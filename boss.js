const actx=()=>{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();return ctx;};
function noise(dur,freq,vol){
  const c=actx(),b=c.createBuffer(1,c.sampleRate*dur,c.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
  const s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;v.gain.value=vol;s.connect(f).connect(v).connect(out());s.start();
}
const crack=()=>{noise(.18,2600+Math.random()*2000,.9);noise(.4,300,.5);};
const POEM=['Се вы, кто дым нарекает своим именем:','Речите Мне из праха — кто вы есть?','Лишь малый знак на камне чёрном, выжженном,','Но сколько в вас упрямства и нечесть','За миг держаться, будто за бессмертье!','На весах вечности каков души ваш вес?','Легче мякины, что летит по ветру,','Но в ней тлеет уголь, полный грозных чудес,','Что заставляет слушать дольше срока.','Ответьте не словами — всей судьбой:','Кто вы, пока Я, сдержанно и строго,','Ищу в мирах невидимый разлом,','Лишь притаясь у швов земного круга,','Жду тихий час, когда один надрез','Откроет то, что скрыто за чертою,','Не выдав ни единого намеренья сьего.'];
let bossRun=false;
async function secret(){
  if(bossRun)return; bossRun=true; stopMusic();
  const o=document.createElement('div');o.id='boss';document.body.appendChild(o);
  const cv=document.createElement('canvas');cv.width=innerWidth;cv.height=innerHeight;cv.style.cssText='position:absolute;inset:0';o.appendChild(cv);
  const g=cv.getContext('2d');g.strokeStyle='#f6e8d0';
  for(let i=0;i<26;i++){
    let x=cv.width/2,y=cv.height*.55,a=Math.random()*6.28;g.lineWidth=1+i/10;g.beginPath();g.moveTo(x,y);
    for(let k=0;k<4+i/3;k++){a+=Math.random()-.5;x+=Math.cos(a)*34;y+=Math.sin(a)*34;g.lineTo(x,y);}g.stroke();
    crack();$('mg').animate([{translate:'0'},{translate:`${i/3}px ${-i/4}px`},{translate:'0'}],120);await wait(240-i*6);
  }
  // интерфейс лопается на осколки
  o.style.background='#000';cv.remove();
  const P=['0 0,50% 55%,50% 0','50% 0,50% 55%,100% 0','100% 0,50% 55%,100% 50%','100% 50%,50% 55%,100% 100%','100% 100%,50% 55%,50% 100%','50% 100%,50% 55%,0 100%','0 100%,50% 55%,0 50%','0 50%,50% 55%,0 0'];
  P.forEach((p,i)=>{const s=$('mg').cloneNode(true);s.removeAttribute('id');s.className='shard';s.style.clipPath=`polygon(${p})`;o.appendChild(s);
    s.animate([{transform:'none'},{transform:`translate(${Math.cos(i*.8-2)*60}vw,${60+Math.random()*60}vh) rotate(${Math.random()*90-45}deg)`,opacity:0}],{duration:1400,easing:'ease-in',fill:'forwards'});});
  noise(1.2,1500,1);closeGame();await wait(2200);
  o.innerHTML='<div class="poem"></div>';const box=o.firstChild;
  let skip=false;const seen=flag('-boss');
  o.onclick=()=>{if(seen){skip=true;}};
  const show=async(text,cls,ms)=>{
    box.className='poem '+cls;
    box.innerHTML=text.split(' ').map(w=>`<span>${[...w].map(c=>`<b style="animation-delay:-${Math.random()}s">${c}</b>`).join('')}</span>`).join(' ');
    const L=box.querySelectorAll('b');L.forEach(b=>b.style.visibility='hidden');
    for(const b of L){if(skip)return;b.style.visibility='';tick();await wait(75);}
    if(!skip)await wait(ms);
  };
  for(let i=0;i<POEM.length&&!skip;i+=2)await show(POEM[i]+' '+POEM[i+1],'',2600);
  if(!skip)await show('Падите перед ногами…','space',1800);
  if(!skip){
    show('ВЕЧНОСТИ','space huge',6000);
    for(let i=0;i<50&&!skip;i++){box.style.setProperty('--j',i/3+'px');o.style.background=`rgb(${i*5},${i*5},${i*5.1})`;if(i%8===0)noise(1,200+i*60,.3+i/80);await wait(100);}
  }
  try{localStorage.setItem(KEY+'-boss','1')}catch(e){}
  fight(o);
}
// фигуры четвёртого уровня: роза, глаз, d20, ажурный ромб
const BROSE=(()=>{let p='<defs><radialGradient id="p" cx=".5" cy=".8" r=".9"><stop offset="0" stop-color="#3d0012"/><stop offset=".6" stop-color="#b30c36"/><stop offset="1" stop-color="#ff6b86"/></radialGradient></defs><path d="M8 50Q2 34 20 40ZM56 50Q64 33 45 41ZM34 56Q48 66 52 52Z" fill="#2f6b3a"/>';
  [[5,27,0],[5,22,36],[5,17,8],[4,12,50],[3,8,15]].forEach(([n,R,rot])=>{for(let i=0;i<n;i++)p+=`<path transform="rotate(${rot+i*360/n} 32 32)" d="M32 34C${32-R*1.1} ${32-R*.2} ${32-R*.7} ${32-R*1.1} 32 ${32-R}C${32+R*.7} ${32-R*1.1} ${32+R*1.1} ${32-R*.2} 32 34Z" fill="url(#p)" stroke="#2a000c" stroke-width=".7"/>`;});
  return p+'<path d="M29 31q4-5 6 0q-2 4-5 2q-1-3 3-3" fill="none" stroke="#1d0008" stroke-width="1.6"/>';})();
const BEYE=(()=>{let fib='',lash='';for(let i=0;i<40;i++){const a=i*.157;fib+=`M${32+Math.cos(a)*5} ${32+Math.sin(a)*5}L${32+Math.cos(a+.05)*12.5} ${32+Math.sin(a+.05)*12.5}`;}
  for(let i=0;i<9;i++){const x=10+i*5.5,y=32-15*Math.sin((i+.7)/9.4*3.14);lash+=`M${x} ${y}q${(i-4)*.8} -6 ${(i-4)*1.7} -8`;}
  return `<defs><radialGradient id="w"><stop offset=".4" stop-color="#fdf7f2"/><stop offset="1" stop-color="#b98a94"/></radialGradient><radialGradient id="i"><stop offset=".3" stop-color="#d9b45a"/><stop offset=".65" stop-color="#2c8a92"/><stop offset="1" stop-color="#072a36"/></radialGradient><clipPath id="c"><path d="M3 33Q30 7 61 31Q35 55 3 33Z"/></clipPath></defs><path d="M2 32Q30 0 62 30Q36 60 2 32Z" fill="#c9907f"/><g clip-path="url(#c)"><rect width="64" height="64" fill="url(#w)"/><path d="M4 33q10-3 14 1M60 31q-9 1-13 5M7 35q8 2 11 6" stroke="#c0394f" stroke-width=".7" fill="none"/><circle cx="32" cy="31" r="14" fill="url(#i)"/><path d="${fib}" stroke="#bfe6d8" stroke-width=".5" opacity=".6"/><circle cx="32" cy="31" r="6" fill="#030708"/><path d="M0 0H64V26Q32 9 0 30Z" fill="#000" opacity=".22"/><ellipse cx="27" cy="25" rx="3.5" ry="2.5" fill="#fff"/><circle cx="37" cy="36" r="1.3" fill="#fff" opacity=".8"/></g><path d="M3 33Q30 7 61 31M6 24Q30 1 57 20" fill="none" stroke="#5a2b28" stroke-width="2"/><path d="M3 33Q35 55 61 31" fill="none" stroke="#8a4a44" stroke-width="1.5"/><path d="${lash}" fill="none" stroke="#1c0d10" stroke-width="1.6" stroke-linecap="round"/>`;})();
const BICON=[BROSE,BEYE,
 '<path d="M32 3L58 18V46L32 61L6 46V18Z" fill="#6a37c8" stroke="#e3d0ff" stroke-width="2"/><path d="M32 15L48 42H16Z" fill="#a878ff" stroke="#e3d0ff" stroke-width="2"/><path d="M32 3V15M58 18L32 15L6 18L16 42L6 46M58 18L48 42L58 46M16 42L32 61L48 42" fill="none" stroke="#e3d0ff" stroke-width="2"/><text x="32" y="37" font-size="13" text-anchor="middle" fill="#fff">20</text>',
 '<g fill="none" stroke="#ffd36b" stroke-width="2.5"><path d="M32 2L58 32L32 62L6 32Z"/><path d="M32 11L49 32L32 53L15 32Z"/><path d="M32 2Q36 28 58 32Q36 36 32 62Q28 36 6 32Q28 28 32 2Z"/><circle cx="32" cy="32" r="7"/><path d="M19 17q9 2 6 12M45 17q-9 2-6 12M19 47q9-2 6-12M45 47q-9-2-6-12"/></g>'];
function fight(o){
  o.onclick=null;o.style.background='#12041f';
  o.innerHTML=`<canvas id="sky"></canvas><div class="hp"><i></i></div><canvas id="tiles"></canvas>`;
  setMusic('boss_loud',800); clearInterval(fadeT); fadeT=fade(music,1,800);
  const sky=o.querySelector('#sky'),s=sky.getContext('2d'),bc=o.querySelector('#tiles'),b=bc.getContext('2d');
  const W=innerWidth,H=innerHeight,TAU=6.2832;sky.width=W/2;sky.height=H/2;
  const N=7;let cell=50;
  const img=BICON.map(d=>{const m=new Image();m.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" height="128">${d}</svg>`);return m;});
  const COLS=['#ff5c84','#35d6e8','#a878ff','#ffd36b'], rnd=n=>Math.random()*n|0;
  const same=(a,c)=>a&&c&&a.c===c.c;
  let off=0,hp=3000,parts=[],shots=[],nums=[],raf,f=0,mx=W/2,my=H,sel=null,down=null,hurt=0,tw=0,shake=0,stars=[],dead=false,roar=0;
  const stop=()=>{cancelAnimationFrame(raf);o.remove();bossRun=false;removeEventListener('pointermove',look);setMusic('main');};
  let lost=0;const look=e=>{if(phase===2||lost)return;mx=e.clientX;my=e.clientY;};addEventListener('pointermove',look);
  
  let phase=1,fields=[],V=6,lastHit=0,dark=0,end=0,note='',noteT=0,gaze=1;
  const tile=()=>({c:rnd(4),dx:0,dy:0,hid:0,fake:phase===2&&Math.random()<.12,star:phase===2&&flag('-help')&&Math.random()<.07});
  const row=prev=>{const a=[],shape=rnd(4);for(let x=0;x<N;x++){
    if(shape===1&&(x===0||x===N-1)||shape===2&&x===3||Math.random()<.08){a.push(null);continue;}
    let t,k=0;do t=tile();while(++k<20&&(same(a[x-1],t)&&same(a[x-2],t)||same(prev.at(-1)?.[x],t)&&same(prev.at(-2)?.[x],t)));a.push(t);}return a;};
  const Y=(F,y)=>F.dir>0?y*cell-F.off:(y-1)*cell+F.off;
  const crumble=(F,x,y,col)=>{for(let i=0;i<6;i++)F.parts.push({x:x*cell+rnd(cell),y:y+rnd(cell),vx:Math.random()*4-2,vy:-Math.random()*4,col,r:4,life:25});};
  function layout(){
    V=phase===2?4:6;cell=Math.floor(Math.min(W*.97/N,H*(phase===2?.21:.46)/V,70));
    fields.forEach((F,i)=>{F.c.width=cell*N;F.c.height=cell*V;F.c.style.top=(phase===2&&i===1?76:H-cell*V-6)+'px';F.c.style.bottom='auto';});
  }
  function addField(){
    const c=document.createElement('canvas');c.className='fld';o.appendChild(c);
    const F={c,b:c.getContext('2d'),rows:[],parts:[],off:0,dir:1,side:0,sx:0,sel:null,down:null};
    for(let i=0;i<7;i++)F.rows.push(row(F.rows));fields.push(F);
    const at=e=>{const r=c.getBoundingClientRect(),x=(Math.floor((e.clientX-r.left-F.sx)/cell)+N)%N,py=e.clientY-r.top;const y=F.rows.findIndex((_,y)=>py>=Y(F,y)&&py<Y(F,y)+cell);return F.rows[y]?.[x]?{x,y:F.rows[y]}:null;};
    const swap=(p,q)=>{const a=p.y[p.x],d=q.y[q.x],dy=(F.rows.indexOf(q.y)-F.rows.indexOf(p.y))*cell,dx=(q.x-p.x)*cell;p.y[p.x]=d;q.y[q.x]=a;d.dx=dx;d.dy=dy;a.dx=-dx;a.dy=-dy;};
    const move=(p,q)=>{if(Math.abs(p.x-q.x)+Math.abs(F.rows.indexOf(p.y)-F.rows.indexOf(q.y))!==1)return false;swap(p,q);play('touch');F.armed=true;if(!matches(F).size)setTimeout(()=>{if(F.rows.includes(p.y)&&F.rows.includes(q.y)&&p.y[p.x]&&q.y[q.x])swap(q,p);},220);return true;};
    c.onpointerdown=e=>{F.down=at(e);if(F.down&&F.sel&&move(F.sel,F.down))F.sel=F.down=null;else F.sel=F.down;c.setPointerCapture(e.pointerId);};
    c.onpointerup=e=>{const q=at(e);if(F.down&&q&&move(F.down,q))F.sel=null;F.down=null;};
  }
  function destroy(F,r,set){
    const y=Y(F,F.rows.indexOf(r));
    r.forEach((t,x)=>{if(t&&set.has(t))crumble(F,x,y,COLS[t.c]);});
    for(let a=0;a<N;){
      if(!r[a]){a++;continue;}let z=a;while(z<N&&r[z])z++;
      const seg=r.slice(a,z),keep=seg.filter(t=>!set.has(t)),gap=Array(seg.length-keep.length).fill(null);
      const out=(a+z)/2<N/2?gap.concat(keep):keep.concat(gap);
      out.forEach((t,i)=>{if(t)t.dx+=(seg.indexOf(t)-i)*cell;r[a+i]=t;});a=z;
    }
  }
  const matches=F=>{const m=new Set(),rows=F.rows;rows.forEach((r,y)=>r.forEach((t,x)=>{
    if(same(t,r[x+1])&&same(t,r[x+2]))[0,1,2].forEach(i=>m.add(r[x+i]));
    if(same(t,rows[y+1]?.[x])&&same(t,rows[y+2]?.[x]))[0,1,2].forEach(i=>m.add(rows[y+i][x]));}));return m;};
  o.querySelector('#tiles').remove();addField();layout();
  const BY=()=>phase===2?H*.52:H*.27;
  const hands=[{d:-1,t:0},{d:1,t:0}];
  const hand=h=>({x:W/2+h.d*Math.min(W*.38,(phase===2?Math.min(W*.13,H*.052):Math.min(W*.17,H*.08))*3.6),y:phase===2?H*.51:H*.27+Math.min(W*.17,H*.08)*.7});
  sky.onpointerdown=e=>hands.forEach(h=>{const p=hand(h);if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<60){h.t=Math.max(0,h.t-.4);play('touch');}});
  const limit=performance.now()+2*213216;
  try{localStorage.setItem(KEY+'-fight','1')}catch(e){}
  track='';if(flag('-help'))setTimeout(()=>{if(o.isConnected){starShow('#fff','АЛЬФА');}},50);

const grad=(x0,y0,x1,y1,...c)=>{const g=s.createLinearGradient(x0,y0,x1,y1);c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g;};
  const radial=(x,y,r,...c)=>{const g=s.createRadialGradient(x,y,0,x,y,r);c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g;};
  const path=(p,close=true)=>{s.beginPath();p.forEach((q,i)=>s[i?'lineTo':'moveTo'](q[0],q[1]));if(close)s.closePath();};
  const fill=(p,col)=>{path(p);s.fillStyle=col;s.fill();};
  const line=(p,col,w)=>{path(p,false);s.strokeStyle=col;s.lineWidth=w;s.stroke();};
  const dot=(x,y,r,col)=>{s.beginPath();s.arc(x,y,Math.max(0,r),0,TAU);s.fillStyle=col;s.fill();};
  const skin=Array.from({length:150},()=>[Math.random()*2-1,Math.random()*2.4-1.2,Math.random()]);
  function boss(){
    if(Math.random()<.007)tw=16;if(tw)tw--;
    const S=phase===2?Math.min(W*.13,H*.052):Math.min(W*.17,H*.08),cx=W/2,cy=BY()+Math.sin(f/40)*4;
    const yaw=TAU/8+Math.sin(f/90)*.2+(tw?.14:0);
    const pr=([x,y,z])=>{const X=x*Math.cos(yaw)+z*Math.sin(yaw),Z=z*Math.cos(yaw)-x*Math.sin(yaw),k=5/(5-Z);return[cx+X*S*k,cy+(y+Z*.16)*S*k];};
    dot(cx,cy,S*3.2,radial(cx,cy,S*3.2,`rgba(${hurt?'255,120,220':help?'255,30,60':'140,60,255'},.55)`,'rgba(60,0,120,0)'));
    // тело и руки — один силуэт без швов, с объёмом и звёздами
    s.save();s.shadowBlur=0;
    const chains=[],hs=[];
    hands.forEach(h=>{const sh=[cx+h.d*S*2.35,cy+S*2.35];let p=hand(h),t=h.t;
      if(end){const k=Math.min(1,(f-end)/60);p={x:p.x+(cx+h.d*S*1.3-p.x)*k,y:p.y+(cy-p.y)*k};t=0;}
      const el=[cx+h.d*(Math.abs(p.x-cx)+S*.75),Math.max(sh[1],p.y)+S*1.7],palm=t>.5,w=S*(.34+.24*Math.abs(t*2-1));
      const mix=(a,c,j,r)=>[a[0]+(c[0]-a[0])*j,a[1]+(c[1]-a[1])*j,r];
      chains.push([[cx+h.d*S,cy+S*2.2,S*.8],[...sh,S*1.08],mix(sh,el,.3,S*.6),mix(sh,el,.6,S*.86),[...el,S*.48],mix(el,[p.x,p.y],.28,S*.74),[p.x,p.y+S*.5,S*.34],[p.x,p.y+S*.1,w]]);
      hs.arms=(hs.arms||[]).concat([[sh,el,p]]);
      for(let i=0;i<4;i++){const x=p.x+(i-1.5)*w*.55;chains.push([[x,p.y,w*.34],[x+(i-1.5)*w*.14,p.y-S*.55,w*.27],[x+(i-1.5)*w*.2,p.y-S*(.95-Math.abs(i-1.5)*.12),w*.2]]);}
      const td=palm?h.d:-h.d;chains.push([[p.x,p.y+S*.3,w*.5],[p.x+td*w*1.2,p.y,w*.32],[p.x+td*w*1.55,p.y-S*.4,w*.23]]);
      hs.push({p,t,w});});
    const shape=()=>{s.beginPath();
      [[cx-S*2.5,H+20],[cx-S*2.6,cy+S*2.2],[cx-S*.8,cy+S*1.45],[cx+S*.8,cy+S*1.45],[cx+S*2.6,cy+S*2.2],[cx+S*2.5,H+20]].forEach((q,i)=>s[i?'lineTo':'moveTo'](...q));s.closePath();
      chains.forEach(c=>{for(let i=1;i<c.length;i++)for(let k=0;k<=7;k++){const j=k/7,[x,y,r]=c[i-1].map((v,n)=>v+(c[i][n]-v)*j);s.moveTo(x+r,y);s.arc(x,y,r,0,TAU);}});};
    shape();s.strokeStyle=hurt?'#ffb0f0':'#c99cff';s.lineWidth=4;s.stroke();
    s.fillStyle=grad(cx-S*3,cy,cx+S*3,cy+S*4,'#2a0d52','#6f3cae','#1a0736');s.fill();
    s.clip();
    s.lineCap=s.lineJoin='round';
    chains.forEach(c=>[[1.3,'rgba(150,90,230,.16)'],[.7,'rgba(190,140,255,.18)'],[.25,'rgba(235,215,255,.16)']].forEach(([k,col])=>{for(let i=1;i<c.length;i++){const r=c[i][2];line([[c[i-1][0]-r*.2,c[i-1][1]-r*.2],[c[i][0]-r*.2,c[i][1]-r*.2]],col,r*k);}}));
    // рельеф мышц
    const muscle=(x,y,rx,ry,a)=>{s.save();s.translate(x,y);s.rotate(a);s.scale(1,ry/rx);dot(0,0,rx,radial(-rx*.25,-rx*.35,rx*1.25,'rgba(225,195,255,.5)','rgba(120,70,200,.18)','rgba(10,0,30,.65)'));s.restore();};
    [-1,1].forEach(d=>{muscle(cx+d*S*.85,cy+S*2.45,S*.9,S*.6,d*.18);muscle(cx+d*S*2.3,cy+S*2.3,S*.75,S*.9,d*.6);
      for(let i=0;i<4;i++)muscle(cx+d*S*.38,cy+S*(3.3+i*.62),S*.36,S*.27,d*.08);
      for(let i=0;i<3;i++)muscle(cx+d*S*(1.25-i*.12),cy+S*(3.25+i*.5),S*.42,S*.14,-d*.5);});
    (hs.arms||[]).forEach(([a,e,p])=>[[a,e,.55,S*.62],[e,[p.x,p.y],.3,S*.52]].forEach(([u,v,j,r])=>muscle(u[0]+(v[0]-u[0])*j,u[1]+(v[1]-u[1])*j,r*1.3,r*.7,Math.atan2(v[1]-u[1],v[0]-u[0]))));
    line([[cx,cy+S*1.9],[cx,cy+S*5.8]],'rgba(10,0,30,.7)',S*.08);
    for(let i=0;i<3;i++){const x=cx+Math.sin(f/70+i*2)*S*2.4,y=cy+S*(2+i*.8);dot(x,y,S*1.6,radial(x,y,S*1.6,i%2?'rgba(255,60,200,.3)':'rgba(60,160,255,.28)','transparent'));}
    skin.forEach(([u,v,r],i)=>dot(cx+u*S*3.6,cy+S*(3.2+v*1.8),r>.93?2.4:.5+r,`rgba(235,220,255,${.3+.5*Math.abs(Math.sin(f/25+i))})`));
    s.restore();
    hs.forEach(({p,t,w})=>{if(t<=.5)return;const o2=(t-.5)*2,y=p.y+S*.15;s.beginPath();s.ellipse(p.x,y,w*.75,w*.45*o2,0,0,TAU);s.fillStyle='#f4e9ff';s.fill();dot(p.x,y,w*.35*o2,radial(p.x,y,w*.35,'#ff8be8','#5a0a7a'));dot(p.x,y,w*.13*o2,'#000');});
    // рывки головой: вперёд-назад и в стороны
    if(tw===15){nod=[(Math.random()-.5)*.5,.8+Math.random()*.45];}
    const k=Math.sin(tw/16*Math.PI),nk=cy+S*1.4;s.save();s.translate(cx,nk);s.rotate(nod[0]*k+(end?Math.sin(f)*.08:0));s.scale(1+(nod[1]-1)*k,1+(nod[1]-1)*k);s.translate(-cx,-nk);
    fill([[cx-S*.55,cy+S],[cx+S*.55,cy+S],[cx+S*.7,cy+S*1.7],[cx-S*.7,cy+S*1.7]],'#2a1050');
const V=[[-1,-1.2,1],[1,-1.2,1],[1,1.2,1],[-1,1.2,1],[-1,-1.2,-1]].map(pr),top=pr([0,-2,0]),back=pr([1,-1.2,-1]),low=pr([-1,1.2,-1]);
    const face=(p,a,c)=>{fill(p,grad(p[0][0],p[0][1],p[2][0],p[2][1],a,c));line([...p,p[0]],'rgba(214,180,255,.75)',1.5);};
    face([V[4],V[0],V[3],low],hurt?'#fff':'#4d2a80',hurt?'#f9c':'#16062c');
    face([V[0],V[1],V[2],V[3]],hurt?'#fff':'#7a47bd',hurt?'#f9c':'#210a3f');
    face([V[4],V[0],top],'#8d5bd0','#3a1a66');face([V[0],V[1],top],'#b688f2','#4c2483');
    const L=(u,v)=>pr([-1.01,v,u]),Rt=(u,v)=>pr([u,v,1.01]);
    skin.forEach(([u,v,r],i)=>{const p=(i%2?L:Rt)(u*.95,v*.95);dot(p[0],p[1],S*.012+r*S*.028,r>.5?'rgba(190,150,255,.22)':'rgba(10,0,25,.4)');});
    // глаз на левой грани
    const c=L(0,-.15);if(lost){mx=c[0];my=c[1];}const ring=(rx,ry)=>Array.from({length:28},(_,i)=>{const a=i/28*TAU;return L(Math.cos(a)*rx,Math.sin(a)*ry*Math.abs(Math.sin(a))**.3-.15);});
    const blink=f%230<9?.06:1,eye=ring(.8,.5*blink);
    fill(ring(.92,.64),'#1a0530');
    s.save();fill(eye,radial(...c,S*.9,'#fff6f0','#d9b9d8','#7a3a78'));path(eye);s.clip();
    for(let i=0;i<14;i++){const a=i*.45,p=[c[0]+Math.cos(a)*S,c[1]+Math.sin(a)*S*.7];line([p,[(p[0]*2+c[0])/3+Math.sin(i)*6,(p[1]*2+c[1])/3],[(p[0]+c[0]*2)/3,(p[1]+c[1]*2)/3+Math.cos(i)*5]],'rgba(170,20,70,.45)',1);}
    const d=Math.hypot(mx-c[0],my-c[1])||1,m=Math.min(d,S*.2),px=c[0]+(mx-c[0])/d*m,py=c[1]+(my-c[1])/d*m*.6,ir=S*.34;
    dot(px,py,ir,radial(px,py,ir,'#ff8be8','#b01fc0','#2a0350'));
    for(let i=0;i<30;i++){const a=i/30*TAU;line([[px+Math.cos(a)*ir*.35,py+Math.sin(a)*ir*.35],[px+Math.cos(a)*ir*.92,py+Math.sin(a)*ir*.92]],'rgba(255,200,255,.3)',1);}
    fill([[px,py-ir*.85],[px+ir*.18,py-ir*.18],[px+ir*.5,py],[px+ir*.18,py+ir*.18],[px,py+ir*.85],[px-ir*.18,py+ir*.18],[px-ir*.5,py],[px-ir*.18,py-ir*.18]],'#080012');
    dot(px-ir*.35,py-ir*.4,ir*.2,'#fff');s.restore();line([...eye,eye[0]],'#c79cff',2);
    // рот на правой грани
    const gape=1+Math.sin(f/33)*.12+(roar?.5:0)+(lost&&f-lost>170?1.1:0),N2=14;
    const up=u=>-.02-.38*(1-u*u),lo=u=>-.02+.62*(1-u*u)*gape,us=Array.from({length:N2+1},(_,i)=>(i/N2*2-1)*.9);
    const mouth=us.map(u=>Rt(u,up(u/.9))).concat(us.slice().reverse().map(u=>Rt(u,lo(u/.9))));
    fill(mouth,radial(...Rt(0,.2),S,'#4a0536','#070008'));line([...mouth,mouth[0]],'#8e4fc0',S*.07);
    for(let i=1;i<N2;i++){const u=us[i],h=(i%2?.3:.19);[[up,h],[lo,-h*.75]].forEach(([fn,len])=>fill([Rt(u-.06,fn(u/.9)),Rt(u+.06,fn(u/.9)),Rt(u+.02,fn(u/.9)+len*(1-Math.abs(u)*.5))],grad(...Rt(u,fn(u/.9)),...Rt(u,fn(u/.9)+len),'#c9b68f','#fffdf2')));}
    const t0=Rt(0,lo(0)-.2),wag=Math.sin(f/22)*S*.22,tip=[t0[0]+wag,t0[1]+S*1.7];
    s.beginPath();s.moveTo(t0[0]-S*.2,t0[1]);s.bezierCurveTo(t0[0]-S*.25,t0[1]+S*.8,tip[0]-S*.2,tip[1]-S*.4,...tip);s.bezierCurveTo(tip[0]+S*.1,tip[1]-S*.6,t0[0]+S*.3,t0[1]+S*.7,t0[0]+S*.2,t0[1]);
    s.fillStyle=grad(...t0,...tip,'#4b0d5e','#c043c9','#3a0750');s.fill();line([t0,[(t0[0]+tip[0])/2,(t0[1]+tip[1])/2],tip],'rgba(40,0,50,.6)',2);
    dot(tip[0],tip[1]+(f%70)*S*.012,S*.045,'rgba(220,150,255,.7)');
    s.restore();
  }
  let nod=[0,1];
  const grain=document.createElement('canvas');grain.width=grain.height=128;{const q=grain.getContext('2d');for(let i=0;i<2600;i++){q.fillStyle=Math.random()<.5?'#fff':'#000';q.fillRect(rnd(128),rnd(128),2,2);}}
  const say=t=>{note=t;noteT=90;};
  const all=()=>fields.flatMap(F=>F.rows.flatMap(r=>r.map((t,x)=>t&&{F,r,t,x}).filter(Boolean)));
  const fling=(F,r,x)=>{const t=r[x];F.parts.push({x:x*cell,y:Y(F,F.rows.indexOf(r)),vx:x<N/2?-7:7,vy:-5,col:COLS[t.c],r:cell*.8,life:55});r[x]=null;};
  const pickSome=n=>all().sort(()=>Math.random()-.5).slice(0,n);
  const ATT=[
    ['ПЕРЕМЕШИВАНИЕ',()=>fields.forEach(F=>F.rows.forEach(r=>{const v=r.filter(Boolean).sort(()=>Math.random()-.5);r.forEach((t,x)=>{if(t){r[x]=v.pop();r[x].dy=-cell/2;}});}))],
    ['СОКРЫТИЕ',()=>pickSome(14).forEach(p=>p.t.hid=420)],
    ['РЁВ',()=>{roar=50;shake=30;noise(1.2,150,1);pickSome(9).forEach(p=>fling(p.F,p.r,p.x));}],
    ['ПОДМЕНА',()=>pickSome(12).forEach(p=>{p.t.c=rnd(4);p.t.dy=-10;})]];
  ATT.push(['УСКОРЕНИЕ',()=>{rush=performance.now()+5000;sweep(100,900,1.5,'sawtooth',.25);}]);
  const SPIN=['ПРОКРУТКА',()=>{spin=performance.now()+1000;for(let i=0;i<14;i++)setTimeout(()=>noise(.05,600+i*200,.7),i*70);}];
  function win(){
    end=f;endAt=performance.now();stopMusic();noise(3,90,1);
    const boom=help?13000:11000;
    fields.forEach(F=>F.c.animate([{opacity:1},{opacity:0}],{duration:1500,fill:'forwards'}));
    const glow=document.createElement('div');glow.className='glow';o.appendChild(glow);
    glow.animate([{opacity:0},{opacity:.25,offset:.45},{opacity:.15,offset:.55},{opacity:.6,offset:.8},{opacity:.4,offset:.86},{opacity:1}],{duration:boom,fill:'forwards'});
    for(let t=0;t<boom;t+=1100)setTimeout(()=>{if(!o.isConnected)return;shake=10+t/300;noise(1,80+t/20,.4+t/boom*.6);sweep(60+t/12,90+t/6,1,'sawtooth',.08+t/boom*.2);},t);
    if(help){const q=document.createElement('canvas');q.className='over';q.width=W;q.height=H;o.appendChild(q);const g=q.getContext('2d');g.strokeStyle='#fff';g.shadowColor='#ffd75a';g.shadowBlur=12;
      [0,1,2,3].forEach(k=>setTimeout(()=>{crack();shake=30;for(let i=0;i<6+k*4;i++){let x=W/2,y=BY(),a=Math.random()*6.28;g.lineWidth=1+k*.7;g.beginPath();g.moveTo(x,y);for(let n=0;n<3+k*3;n++){a+=Math.random()-.5;x+=Math.cos(a)*22;y+=Math.sin(a)*22;g.lineTo(x,y);}g.stroke();}},k*3200));
      setTimeout(()=>q.remove(),boom);}
    sayAll(o,help?FALL:'НЕТ! НЕТ! Я НЕ ПОЗВОЛЮ! Я ЕСТЬ ВСЁ! Я ВЕЧНОСТЬ! Я НЕ МОГУ ИСЧЕЗНУТЬ! НЕЕЕЕЕЕЕТ!',help?'gold':'space',boom-600);
    
    setTimeout(()=>{noise(2.5,1200,1);fanfare();fields.forEach(F=>F.c.style.display='none');glow.animate([{opacity:1},{opacity:0}],{duration:1800,fill:'forwards'});
      for(let i=0;i<260;i++)nums.push({x:W/2,y:BY(),vx:Math.random()*22-11,vy:Math.random()*22-11,life:130,col:COLS[i%4]});end=-1;
      o.animate([{filter:'brightness(1)'},{filter:'brightness(0)'}],{duration:3200,delay:1500,fill:'forwards'});},boom);
    try{['-fight','-help','-loss'].forEach(k=>localStorage.removeItem(KEY+k))}catch(e){}
    setTimeout(()=>{if(o.isConnected){stop();closeGame();menu();}},boom+5200);
  }
  const fuzz=document.createElement('canvas');fuzz.width=90;fuzz.height=160;fuzz.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:5;opacity:0;pointer-events:none;image-rendering:pixelated';o.appendChild(fuzz);
  function lose(){
    lost=f;note='';noteT=0;attackSound('РЁВ');shake=40;
    fields.forEach(F=>{F.rows.forEach((r,y)=>r.forEach((t,x)=>{if(t)crumble(F,x,Y(F,y),COLS[t.c]);r[x]=null;}));});
    let n=1;try{n=+(localStorage.getItem(KEY+'-loss')||0)+1;localStorage.setItem(KEY+'-loss',n)}catch(e){}
    (async()=>{
      await typeText(o,'Мнимая тварь, рождённая в плоти и душе, позволь мне завершить твоё начало.','space over',60);await wait(800);
      o.querySelector('.poem')?.remove();roar=200;shake=60;attackSound('РЁВ');sweep(220,30,2.5,'sawtooth',.6);
      const q=document.createElement('canvas');q.className='over';q.width=90;q.height=160;o.appendChild(q);const g=q.getContext('2d');
      for(let k=0;k<45&&o.isConnected;k++){for(let i=0;i<8+k;i++){g.fillStyle=`hsl(${rnd(360)} 100% 55%)`;g.fillRect(rnd(90)-20,rnd(160),10+rnd(70),1+rnd(9));}g.drawImage(q,rnd(13)-6,rnd(9)-4);if(k%6===0)noise(.3,500+rnd(4000),.6);await wait(60);}
      g.fillStyle='#000';g.fillRect(0,0,90,160);await wait(1500);
      if(o.isConnected){stop();afterLoss(n);}
    })();
  }
  let atk=false,endAt=0,spin=0,rush=0,paused=0;const help=flag('-help');let live=true;
  function starShow(color,word){
    paused=performance.now()+5000;
    const w=document.createElement('div');w.className='starshow';o.appendChild(w);
    [-1,1].forEach(d=>{const st=document.createElement('i');st.style.background=color;w.appendChild(st);
      st.animate([{translate:`${d*60}vw ${d*60}vh`,scale:.2,easing:'cubic-bezier(.7,0,1,.4)'},{translate:`${d*14}vw ${d*3}vh`,scale:1,offset:.25,easing:'linear'},{translate:`${d*10}vw 0`,scale:1.25,offset:.85,easing:'ease-in'},{translate:`${-d*80}vw ${-d*60}vh`,scale:.3}],{duration:5000,fill:'forwards'});});
    const t=document.createElement('b');t.textContent=word;t.style.color=color==='#000'?'#000':'#fff';if(color==='#000')t.style.textShadow='0 0 14px #fff,0 0 4px #fff';w.appendChild(t);
    t.animate([{opacity:0},{opacity:0,offset:.22},{opacity:1,offset:.35},{opacity:1,offset:.82},{opacity:0}],5000);
    sweep(60,900,1.3,'sine',.3);setTimeout(()=>{noise(2,3000,.25);sweep(523,520,2.5,'triangle',.25);},1300);
    setTimeout(()=>w.remove(),5000);
  }
  // ход, дающий тройку
  function findMove(F){
    for(let y=0;y<F.rows.length;y++)for(let x=0;x<N;x++)for(const [u,v] of [[1,0],[0,1]]){
      const r=F.rows[y],q=F.rows[y+v];if(!r[x]||!q?.[x+u])continue;
      const a=r[x],c=q[x+u];r[x]=c;q[x+u]=a;const ok=matches(F).size;r[x]=a;q[x+u]=c;
      if(ok&&Y(F,y)>=0&&Y(F,y+v)<F.c.height-cell)return[a,c];}
    return[];
  }
  // комбо: 4 в ряд сносят линию, 5 и больше — весь вид фигур
  function combo(F,m){
    let n=0;const R=F.rows,H2=R.length;
    for(const [u,v] of [[1,0],[0,1]])for(let y=0;y<H2;y++)for(let x=0;x<N;x++){
      const t=R[y][x];if(!t||same(t,R[y-v]?.[x-u]))continue;let k=1;while(same(t,R[y+v*k]?.[x+u*k]))k++;
      if(k<4)continue;n++;
      R.forEach((r,j)=>r.forEach((q,i)=>{if(q&&(k>4?q.c===t.c:u?j===y:i===x))m.add(q);}));}
    if(n){say('КОМБО!');shake=18;sweep(200,1200,.4,'square',.2);}
  }
  function frame(){
    live=!end&&!lost&&performance.now()>paused;
    f++;if(hurt)hurt--;if(roar)roar--;shake*=.85;
    const left=Math.max(0,limit-performance.now());
    if(!left&&!end&&!lost)lose();
    s.setTransform(.5,0,0,.5,0,0);
    s.fillStyle=grad(0,0,0,H,'#0a0218','#1d0838','#07010f');s.fillRect(0,0,W,H);
    for(let i=0;i<4;i++){const x=W*(.5+.5*Math.sin(f/(300+i*90)+i*2)),y=H*(.2+i*.22),r=W*.7;dot(x,y,r,radial(x,y,r,`hsla(${255+i*25},90%,45%,.28)`,'transparent'));}
    if(Math.random()<.06)stars.push({x:Math.random()*W*1.4,y:-20});
    stars=stars.filter(p=>{p.x-=6;p.y+=9;line([[p.x,p.y],[p.x+50,p.y-75]],grad(p.x,p.y,p.x+50,p.y-75,'#fff','transparent'),2);return p.y<H;});
    s.globalAlpha=.09;s.fillStyle=s.createPattern(grain,'repeat');s.save();const gx=rnd(128),gy=rnd(128);s.translate(-gx,-gy);s.fillRect(0,0,W+128,H+128);s.restore();s.globalAlpha=1;
    if(end>=0){s.shadowColor=end?'#fff':'#a05cff';s.shadowBlur=end?Math.min(60,(performance.now()-endAt)/150):6;if(end){s.save();s.translate(Math.random()*8-4,Math.random()*8-4);}boss();if(end){const k=Math.min(1,(performance.now()-endAt)/9000),gr=Math.min(W,H)*(.25+k*.8+Math.sin(f/5)*.04);dot(W/2,BY(),gr,radial(W/2,BY(),gr,`rgba(255,245,255,${k})`,`rgba(190,110,255,${k*.6})`,'transparent'));for(let i=0;i<14;i++){const a=i*.449+f/90;line([[W/2,BY()],[W/2+Math.cos(a)*gr*1.5,BY()+Math.sin(a)*gr*1.5]],`rgba(255,240,255,${k*.45})`,2+k*5);}s.restore();}s.shadowBlur=0;}
    shots=shots.filter(p=>{p.t+=.06;const q=t=>[p.x+(W/2-p.x)*t+Math.sin(t*3.14)*p.bend,p.y+(BY()-p.y)*t];line([q(Math.max(0,p.t-.25)),q(p.t)],p.col,5);dot(...q(p.t),7,'#fff');
      if(p.t>=1){hurt=6;shake=12;tw=tw||16;noise(.2,500,.35);return false;}return true;});
    nums=nums.filter(p=>{p.x+=p.vx;p.y+=p.vy;if(p.text){s.font='bold 26px Georgia';s.fillStyle=p.col;s.fillText(p.text,p.x,p.y);}else dot(p.x,p.y,p.life/6,p.col);return --p.life>0;});
    const sec=Math.ceil(left/1000);s.textAlign='center';s.fillStyle=sec<30?'#ff5c84':'#e8d8ff';s.font='bold 18px Georgia';
    s.fillText(`${sec/60|0}:${String(sec%60).padStart(2,'0')}`,W/2,phase===2?H*.37:Math.max(86,H*.105));
    if(noteT){noteT--;s.font='bold 24px Georgia';s.fillText(note,W/2,H*(phase===2?.62:.46));}
    if(live){
      if(phase===1&&hp<=1500){phase=2;shake=40;noise(2,120,1);addField();fields[0].rows=fields[0].rows.slice(0,5);fields[1].rows=fields[1].rows.slice(0,5);layout();say('ФАЗА II');if(help)starShow('#000','ОМЕГА');attackSound('РЁВ');}
      if(help&&phase===2&&f%90===0){const t=all().find(p=>p.t.fake);if(t)t.t.fake=false;}
      if(f%((phase===2?330:450)*(help?.65:1)|0)===0)atk=true;
      if(atk&&!fields.some(F=>F.chain)){atk=false;const list=phase===2?[...ATT,SPIN]:ATT,a=list[rnd(list.length)];fields.forEach(F=>F.armed=false);say(a[0]);a[1]();attackSound(a[0]);}
      if(phase===2){if(f%420===0){gaze^=1;say(gaze?'ВЗГЛЯД ВНИЗ':'ВЗГЛЯД ВВЕРХ');attackSound('ВЗГЛЯД');}mx=W/2;my=gaze?H:0;
        if(f%700===350){say('ОБРАТНЫЙ ХОД');attackSound('ХОД');fields.forEach(F=>{F.off=cell-F.off;F.dir*=-1;F.side=F.side?-F.side:(F.dir>0?1:-1);});}}
      let open2=0;hands.forEach((h,i)=>{const was=h.t;h.t=Math.min(1,h.t+(i?.0011:.0009)*(help?1.5:1));if(was<1&&h.t>=1)attackSound('РУКИ');if(h.t>=1)open2++;});
      dark=Math.max(0,Math.min(.75,dark+(open2?.004*open2:-.02)));
      if(open2){hp=Math.min(3000,hp+open2*.8);if(f%50===0)pickSome(open2).forEach(p=>fling(p.F,p.r,p.x));}
    }
    // чем дольше босс не получает урон, тем сильнее ломается картинка
    const bad=end?0:Math.min(1,(f-lastHit)/900);
    for(let i=0;i<bad*7;i++){const y=rnd(sky.height),h=2+rnd(14);if(Math.random()<bad)s.drawImage(sky,0,y,sky.width,h,(rnd(60)-30)*bad*2,y*2,W,h*2);}
    o.querySelector('.hp').style.translate=bad>.5?`${rnd(9)-4}px ${rnd(9)-4}px`:'';
    if(lost){o.style.filter='';const k=Math.min(1,(f-lost-50)/150);if(k>0){const q=fuzz.getContext('2d'),d=q.createImageData(90,160);for(let i=0;i<d.data.length;i+=4){const v=rnd(256);d.data.set([v,v,v,255],i);}q.putImageData(d,0,0);fuzz.style.opacity=k;if(f%12===0)noise(.3,2500,.25*k);}}
    else if(!end)o.style.filter=`brightness(${1-dark})`;
    fields.forEach((F,i)=>{
      const b=F.b;
      if(live){const ratio=F.rows.flat().filter(Boolean).length/(N*F.rows.length);const n=performance.now();F.off+=n<spin?14:((phase===2?1.2:.9)+Math.max(0,.72-ratio)*3)*(n<rush?4.5:1);}
      if(live&&F.side){F.sx+=F.side*.4;if(Math.abs(F.sx)>=cell){F.rows.forEach(r=>F.side>0?r.unshift(r.pop()):r.push(r.shift()));F.sx=0;F.sel=F.down=null;}}
      while(F.off>=cell){F.off-=cell;const up=F.dir>0,r=up?F.rows.shift():F.rows.pop();r.forEach((t,x)=>{if(t)crumble(F,x,up?0:cell*(V-1),COLS[t.c]);});up?F.rows.push(row(F.rows)):F.rows.unshift(row([]));F.sel=F.down=null;}
      if(live&&(f%18===0||F.chain&&f>=F.next)){const m=matches(F);if(m.size){
        const mine=F.armed||F.chain>0;if(mine){F.chain=(F.chain||0)+1;F.next=f+14;if(F.chain>1)say('КАСКАД ×'+F.chain);}if(mine)combo(F,m);const real=mine?[...m].reduce((a,t)=>a+(t.fake?0:t.star?2:1),0):0,fake=mine?[...m].filter(t=>t.fake).length:0,hit=phase===1||i===(gaze?0:1)?real*15:0;
        F.rows.forEach((r,y)=>r.forEach((t,x)=>{if(hit&&m.has(t)&&x%2===0)shots.push({x:F.c.offsetLeft+x*cell+cell/2,y:F.c.offsetTop+Y(F,y),t:0,bend:rnd(160)-80,col:COLS[t.c]});}));
        if(mine&&[...m].some(t=>t.star)){noise(.5,3500,.6);shake=25;nums.push({x:W/2,y:BY(),vx:0,vy:-1,life:60,col:'#fff',text:'★ ×2'});}
        F.rows.forEach(r=>destroy(F,r,m));if(help&&hit){const h=hands[rnd(2)];h.t=Math.max(0,h.t-.5);}hp=Math.min(3000,hp-hit+fake*60);if(hit)lastHit=f;
        nums.push({x:W/2,y:BY()-60,vx:0,vy:-1.5,life:45,col:fake?'#7dff9a':'#ffd36b',text:fake?'+'+fake*60:hit?'−'+hit:'мимо взгляда'});
        if(hp<=0)win();}else{F.armed=false;F.chain=0;}}
      if(live&&help&&f%45===0)F.hint=findMove(F);
      if(live&&help&&f%40===0){const r=F.rows[1+rnd(F.rows.length-2)],x=r.indexOf(null);if(x>=0)r[x]={...tile(),dy:-cell};}
      F.c.style.outline=help&&phase===2&&i===(gaze?0:1)?'3px solid #ffd75a':'';
      b.clearRect(0,0,F.c.width,F.c.height);
      F.rows.forEach((r,y)=>r.forEach((t,x)=>{if(!t)return;t.dx*=.82;t.dy*=.82;const X=((x*cell+F.sx+cell)%(cell*N)+cell*N)%(cell*N)-cell+t.dx,y2=Y(F,y)+t.dy,on=F.sel&&F.sel.y===r&&F.sel.x===x;
        b.fillStyle='#32175c';b.fillRect(X+2,y2+2,cell-4,cell-4);b.strokeStyle=on?'#fff':'#9a6ee8';b.lineWidth=on?3:1.5;b.strokeRect(X+2,y2+2,cell-4,cell-4);
        b.save();b.translate(X+cell/2,y2+cell/2);if(t.fake){b.scale(-1,1);b.rotate(.3);}b.drawImage(img[t.c],-cell*.4,-cell*.4,cell*.8,cell*.8);b.restore();
        if(t.star){b.fillStyle='#000';b.strokeStyle='#fff';b.lineWidth=1.5;b.beginPath();for(let k=0;k<10;k++){const a=k*.628+f/40,q=cell*(k%2?.13:.36);b.lineTo(X+cell/2+Math.sin(a)*q,y2+cell/2+Math.cos(a)*q);}b.closePath();b.fill();b.stroke();}
        if(F.hint?.includes(t)){b.strokeStyle='#ffd75a';b.lineWidth=2+Math.sin(f/8)*2;b.strokeRect(X+3,y2+3,cell-6,cell-6);}
        if(t.fake){b.fillStyle='rgba(60,255,120,.22)';b.fillRect(X+2,y2+2,cell-4,cell-4);b.strokeStyle='#5dff8a';b.lineWidth=2;b.setLineDash([5,4]);b.strokeRect(X+4,y2+4,cell-8,cell-8);b.setLineDash([]);b.beginPath();b.moveTo(X+cell*.7,y2+3);b.lineTo(X+cell*.45,y2+cell*.4);b.lineTo(X+cell*.6,y2+cell*.55);b.lineTo(X+cell*.3,y2+cell-3);b.stroke();}
        if(t.hid){t.hid--;b.fillStyle='#777';b.fillRect(X+2,y2+2,cell-4,cell-4);for(let k=0;k<60;k++){b.fillStyle=k%2?'#222':'#ccc';b.fillRect(X+3+rnd(cell-9),y2+3+rnd(cell-9),4,4);}}}));
      F.parts=F.parts.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.3;b.globalAlpha=Math.min(1,p.life/20);b.fillStyle=p.col;b.fillRect(p.x,p.y,p.r,p.r);b.globalAlpha=1;return --p.life>0;});
      F.c.style.translate=Math.random()<bad*.3?`${(rnd(17)-8)*bad}px`:'';F.c.style.filter=bad>.4?`hue-rotate(${rnd(120)*bad}deg)`:'';
    });
    o.querySelector('.hp i').style.width=Math.max(0,hp/30)+'%';
    if(o.isConnected)raf=requestAnimationFrame(frame);
  }
  if(DEV){const q=document.createElement('button');q.className='devlose';q.textContent='Тест: проиграть';q.onclick=()=>{if(!end&&!lost){q.remove();lose();}};o.appendChild(q);}
  frame();
}
function sweep(a,z,d,type,vol){const c=actx(),p=c.createOscillator(),v=c.createGain(),t=c.currentTime;p.type=type;p.frequency.setValueAtTime(a,t);p.frequency.exponentialRampToValueAtTime(z,t+d);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+d);p.connect(v).connect(out());p.start(t);p.stop(t+d);}
function attackSound(n){
  if(n==='ПЕРЕМЕШИВАНИЕ')for(let i=0;i<9;i++)setTimeout(()=>noise(.07,700+i*300,.8),i*60);
  else if(n==='СОКРЫТИЕ'){noise(1.4,5000,.5);sweep(900,90,1.2,'square',.12);}
  else if(n==='РЁВ'){sweep(140,38,1.6,'sawtooth',.5);sweep(97,30,1.6,'square',.3);noise(1.6,250,1);}
  else if(n==='ПОДМЕНА')[0,1,2,3,4].forEach(i=>setTimeout(()=>sweep(300+i*180,120,.2,'triangle',.25),i*90));
  else if(n==='ВЗГЛЯД'){sweep(60,520,1,'sine',.35);noise(1,1800,.2);}
  else if(n==='ХОД'){sweep(700,60,1.1,'sawtooth',.25);noise(.8,900,.5);}
  else [0,220,800,1020].forEach(t=>setTimeout(()=>sweep(80,35,.25,'sine',.8),t));
}
async function sayAll(o,text,cls,total){
  const parts=text.match(/[^!.;]+[!.;]+/g)||[text], per=total/text.length;
  for(const p of parts){
    if(!o.isConnected)return;
    const t=p.trim(), box=await typeText(o,t,cls+' over finale',per*.6);
    await wait(per*.4*p.length); box?.remove();
  }
}
async function typeText(o,text,cls,ms){
  const box=document.createElement('div');box.className='poem '+cls;o.appendChild(box);
  box.innerHTML=text.split(' ').map(w=>`<span>${[...w].map(c=>`<b>${c}</b>`).join('')}</span>`).join(' ');
  const L=box.querySelectorAll('b');L.forEach(c=>c.style.visibility='hidden');
  for(const c of L){if(!box.isConnected)return;c.style.visibility='';tick();await wait(ms);}
  return box;
}
const FALL='Внемли... Внемли слабости своей. Гордости ты не исполнен, коль принял помощь и отрекся от крепости духа; ибо цена твоя ничтожна, коль принял ты начало и конец, отринув узы вечного — и ныне твой час пробил, и падешь ты во прах!';
async function afterLoss(n){
  if(n<3||flag('-help'))return taunt(VERSE,'gold');
  bossRun=true;stopMusic();
  const o=document.createElement('div');o.id='boss';o.style.background='#000';document.body.appendChild(o);
  await typeText(o,n===3?'Твоё пламя, словно очаг звезды, горит и бьётся в лад с миром. Твои страдания, хоть и рекутся идущими во благо, подобно Сизифову труду не дают плода и не приносят итога. Приими же помощь Альфы и Омеги.':'Чту гордость твою и крепость духа, но ведай: рука Моя всегда простерта к тебе на помощь.','gold',45);
  const nav=document.createElement('div');nav.className='choice';nav.innerHTML='<button>Принять</button><button>Отклонить</button>';o.appendChild(nav);
  const [yes,no]=nav.children;
  yes.onclick=async()=>{yes.onclick=no.onclick=null;try{localStorage.setItem(KEY+'-help','1')}catch(e){}
    o.querySelector('.poem').remove();no.style.visibility='hidden';sweep(220,880,2,'sine',.3);
    o.animate([{background:'#000'},{background:'#fff3c8'}],{duration:2200,fill:'forwards'});
    const r=yes.getBoundingClientRect();yes.animate([{translate:'0 0',scale:1},{translate:`${innerWidth/2-r.x-r.width/2}px ${innerHeight/2-r.y-r.height/2}px`,scale:2}],{duration:1800,easing:'ease-in-out',fill:'forwards'});
    await wait(3000);o.remove();taunt([],'gold');};
  no.onclick=async()=>{yes.onclick=no.onclick=null;o.innerHTML='';await typeText(o,'Се твой жребий. Око же Мое не отступит от тебе во веки.','gold',60);await wait(2500);o.remove();taunt([],'gold');};
}
function tick(){noise(.16,3800,.07);sweep(55+Math.random()*10,38,.16,'sawtooth',.35);return;}
const TAUNT=['Уползаешь, червь?','Боягуз. Ты открыл дверь и решил, что её можно тихо притворить?','Из праха ты пришёл — и в щель забиться хочешь.','Выходи на бой. Мне нужен мой сосуд.'];
const VERSE=['Внемли, чадо: не сдавайся,','ибо твой час ещё не пришёл и путь твой не окончен.','Держи лампаду и борись, доколе в груди бьётся пламя.'];
async function taunt(lines=TAUNT,cls='space'){
  bossRun=true;stopMusic();$('boss')?.remove();
  const o=document.createElement('div');o.id='boss';o.style.background='#000';o.innerHTML=`<div class="poem ${cls}"></div>`;document.body.appendChild(o);
  for(const line of lines){const box=o.firstChild;box.innerHTML=line.split(' ').map(w=>`<span>${[...w].map(c=>`<b>${c}</b>`).join('')}</span>`).join(' ');
    const L=box.querySelectorAll('b');L.forEach(b=>b.style.visibility='hidden');for(const b of L){b.style.visibility='';tick();await wait(60);}await wait(1500);}
  fight(o);
}
// перезаход во время боя; #free в адресе снимает замок (для проверки)
addEventListener('load',()=>$('gate').addEventListener('click',()=>{if(!DEV){if(flag('-fight'))setTimeout(()=>taunt(),50);return;}if(location.hash==='#free'){try{localStorage.removeItem(KEY+'-fight')}catch(e){}}else if(flag('-fight'))setTimeout(()=>taunt(),50);}));
addEventListener('load',()=>{if(DEV&&location.hash==='#boss'){$('gate').addEventListener('click',()=>setTimeout(()=>{$('menu').hidden=false;openGame(0,4);},100),{once:true});}});
