const actx=()=>{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();return ctx;};
function noise(dur,freq,vol){
  const c=actx(),b=c.createBuffer(1,c.sampleRate*dur,c.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
  const s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;v.gain.value=vol;s.connect(f).connect(v).connect(c.destination);s.start();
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
    for(const b of L){if(skip)return;b.style.visibility='';await wait(75);}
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
const BICON=[
 '<circle cx="32" cy="32" r="26" fill="#8c0f35"/><path d="M32 8C50 8 60 26 52 42C44 60 16 58 9 42C4 26 16 8 32 8Z" fill="#c4174a"/><path d="M14 30C18 48 46 52 50 30C44 40 22 42 14 30ZM20 22C24 36 44 36 45 20C38 28 28 28 20 22ZM27 20Q33 10 41 18Q34 16 31 24Q36 30 41 24Q38 34 29 30Q23 25 27 20Z" fill="#ff5c84"/>',
 '<path d="M3 32Q32 4 61 32Q32 60 3 32Z" fill="#f3eaff" stroke="#8d5fd0" stroke-width="3"/><circle cx="32" cy="32" r="13" fill="#1fb6c9"/><circle cx="32" cy="32" r="6" fill="#06101c"/><circle cx="28" cy="27" r="3" fill="#fff"/>',
 '<path d="M32 3L58 18V46L32 61L6 46V18Z" fill="#6a37c8" stroke="#e3d0ff" stroke-width="2"/><path d="M32 15L48 42H16Z" fill="#a878ff" stroke="#e3d0ff" stroke-width="2"/><path d="M32 3V15M58 18L32 15L6 18L16 42L6 46M58 18L48 42L58 46M16 42L32 61L48 42" fill="none" stroke="#e3d0ff" stroke-width="2"/><text x="32" y="37" font-size="13" text-anchor="middle" fill="#fff">20</text>',
 '<g fill="none" stroke="#ffd36b" stroke-width="2.5"><path d="M32 2L58 32L32 62L6 32Z"/><path d="M32 11L49 32L32 53L15 32Z"/><path d="M32 2Q36 28 58 32Q36 36 32 62Q28 36 6 32Q28 28 32 2Z"/><circle cx="32" cy="32" r="7"/><path d="M19 17q9 2 6 12M45 17q-9 2-6 12M19 47q9-2 6-12M45 47q-9-2-6-12"/></g>'];
function fight(o){
  o.onclick=null;o.style.background='#12041f';
  o.innerHTML=`<canvas id="sky"></canvas><button class="eyebtn">${$('back').innerHTML}</button><nav class="lv">${levelButtons()}</nav><div class="hp"><i></i></div><canvas id="tiles"></canvas>`;
  setMusic('boss_loud',800); clearInterval(fadeT); fadeT=fade(music,1,800);
  const sky=o.querySelector('#sky'),s=sky.getContext('2d'),bc=o.querySelector('#tiles'),b=bc.getContext('2d');
  const W=sky.width=innerWidth,H=sky.height=innerHeight,TAU=6.2832;
  const N=7,cell=Math.floor(Math.min(W*.96/N,H*.4/5,70));bc.width=cell*N;bc.height=cell*5;
  const img=BICON.map(d=>{const m=new Image();m.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" height="128">${d}</svg>`);return m;});
  const COLS=['#ff5c84','#35d6e8','#a878ff','#ffd36b'], rnd=n=>Math.random()*n|0;
  const same=(a,c)=>a&&c&&a.c===c.c;
  const row=prev=>{const a=[],shape=rnd(4);for(let x=0;x<N;x++){
      if(shape===1&&(x===0||x===N-1)||shape===2&&x===3||Math.random()<.1){a.push(null);continue;}
      let t,k=0;do t={c:rnd(4),dx:0,dy:0};while(++k<20&&(same(a[x-1],t)&&same(a[x-2],t)||same(prev.at(-1)?.[x],t)&&same(prev.at(-2)?.[x],t)));a.push(t);}return a;};
  const rows=[];for(let i=0;i<6;i++)rows.push(row(rows));
  let off=0,hp=3000,parts=[],shots=[],nums=[],raf,f=0,mx=W/2,my=H,sel=null,down=null,hurt=0,tw=0,shake=0,stars=[],dead=false,roar=0;
  const stop=()=>{cancelAnimationFrame(raf);o.remove();bossRun=false;removeEventListener('pointermove',look);setMusic('main');};
  const look=e=>{mx=e.clientX;my=e.clientY;};addEventListener('pointermove',look);
  o.querySelector('.eyebtn').onclick=()=>{play('touch');stop();};
  o.querySelector('.lv').onclick=e=>{const l=+e.target.dataset.l;if(l&&l<4){stop();openGame(0,l);}};
  // клетка уничтожается целиком; сдвигаются только соседи сбоку, вертикально ничего не падает
  function destroy(r,dead){
    const k=rows.indexOf(r);
    r.forEach((t,x)=>{if(!t||!dead.has(t))return;const X=x*cell,Y=k*cell-off;
      for(let i=0;i<14;i++)parts.push({x:X+cell/2,y:Y+cell/2,vx:Math.random()*8-4,vy:Math.random()*8-5,col:COLS[t.c],r:2+rnd(5),life:35});});
    for(let a=0;a<N;){
      if(!r[a]){a++;continue;}let z=a;while(z<N&&r[z])z++;
      const seg=r.slice(a,z),keep=seg.filter(t=>!dead.has(t)),gap=Array(seg.length-keep.length).fill(null);
      const out=(a+z)/2<N/2?gap.concat(keep):keep.concat(gap);
      out.forEach((t,i)=>{if(t)t.dx+=(seg.indexOf(t)-i)*cell;r[a+i]=t;});a=z;
    }
  }
  const matches=()=>{const m=new Set();rows.forEach((r,y)=>r.forEach((t,x)=>{
    if(same(t,r[x+1])&&same(t,r[x+2]))[0,1,2].forEach(i=>m.add(r[x+i]));
    if(same(t,rows[y+1]?.[x])&&same(t,rows[y+2]?.[x]))[0,1,2].forEach(i=>m.add(rows[y+i][x]));}));return m;};
  const at=e=>{const r=bc.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/cell),y=Math.floor((e.clientY-r.top+off)/cell);return rows[y]?.[x]?{x,y:rows[y]}:null;};
  const swap=(p,q)=>{const a=p.y[p.x],c=q.y[q.x],dk=(rows.indexOf(q.y)-rows.indexOf(p.y))*cell,dx=(q.x-p.x)*cell;p.y[p.x]=c;q.y[q.x]=a;c.dx=dx;c.dy=dk;a.dx=-dx;a.dy=-dk;};
  const tryMove=(p,q)=>{if(Math.abs(p.x-q.x)+Math.abs(rows.indexOf(p.y)-rows.indexOf(q.y))!==1)return false;swap(p,q);play('touch');if(!matches().size)setTimeout(()=>{if(rows.includes(p.y)&&rows.includes(q.y)&&p.y[p.x]&&q.y[q.x])swap(q,p);},220);return true;};
  bc.onpointerdown=e=>{down=at(e);if(down&&sel&&tryMove(sel,down))sel=down=null;else sel=down;bc.setPointerCapture(e.pointerId);};
  bc.onpointerup=e=>{const q=at(e);if(down&&q&&tryMove(down,q))sel=null;down=null;};

  const grad=(x0,y0,x1,y1,...c)=>{const g=s.createLinearGradient(x0,y0,x1,y1);c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g;};
  const radial=(x,y,r,...c)=>{const g=s.createRadialGradient(x,y,0,x,y,r);c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g;};
  const path=(p,close=true)=>{s.beginPath();p.forEach((q,i)=>s[i?'lineTo':'moveTo'](q[0],q[1]));if(close)s.closePath();};
  const fill=(p,col)=>{path(p);s.fillStyle=col;s.fill();};
  const line=(p,col,w)=>{path(p,false);s.strokeStyle=col;s.lineWidth=w;s.stroke();};
  const dot=(x,y,r,col)=>{s.beginPath();s.arc(x,y,Math.max(0,r),0,TAU);s.fillStyle=col;s.fill();};
  const skin=Array.from({length:150},()=>[Math.random()*2-1,Math.random()*2.4-1.2,Math.random()]);
  function boss(){
    if(Math.random()<.007)tw=16;if(tw)tw--;
    const S=Math.min(W*.19,H*.085),cx=W/2+(tw?Math.random()*10-5:0),cy=H*.31+Math.sin(f/40)*5;
    const yaw=TAU/8+Math.sin(f/90)*.2+(tw?.14:0);
    const pr=([x,y,z])=>{const X=x*Math.cos(yaw)+z*Math.sin(yaw),Z=z*Math.cos(yaw)-x*Math.sin(yaw),k=5/(5-Z);return[cx+X*S*k,cy+(y+Z*.16)*S*k];};
    dot(cx,cy,S*3.2,radial(cx,cy,S*3.2,`rgba(${hurt?'255,120,220':'140,60,255'},.55)`,'rgba(60,0,120,0)'));
    // ноги бактериофага
    s.lineCap='round';
    [-1,1].forEach(d=>[0,1,2].forEach(i=>{const w=Math.sin(f/28+i*2+d)*S*.12,p=[[cx+d*S*.3,cy+S*1.55],[cx+d*S*(1.2+i*.45)+w,cy+S*(1.2+i*.3)],[cx+d*S*(1.7+i*.5)-w,cy+S*(2.7-i*.12)]];
      line(p,'#160626',S*.13);line(p,'#7b49c4',S*.04);dot(...p[1],S*.09,'#9d6be8');}));
    // воротник и плечи
    fill([[cx-S*2.3,cy+S*3],[cx-S*.7,cy+S*1.75],[cx+S*.7,cy+S*1.75],[cx+S*2.3,cy+S*3]],grad(cx,cy+S*1.7,cx,cy+S*3,'#35165c','rgba(18,4,31,0)'));
    for(let i=0;i<5;i++){const y=cy+S*(1.25+i*.14),w=S*(.62-i*.04);s.beginPath();s.ellipse(cx,y,w,S*.11,0,0,TAU);s.fillStyle=grad(cx-w,y,cx+w,y,'#1b0833','#9a68dd','#1b0833');s.fill();}
    const V=[[-1,-1.2,1],[1,-1.2,1],[1,1.2,1],[-1,1.2,1],[-1,-1.2,-1]].map(pr),top=pr([0,-2,0]),back=pr([1,-1.2,-1]),low=pr([-1,1.2,-1]);
    const face=(p,a,c)=>{fill(p,grad(p[0][0],p[0][1],p[2][0],p[2][1],a,c));line([...p,p[0]],'rgba(214,180,255,.75)',1.5);};
    face([V[4],V[0],V[3],low],hurt?'#fff':'#4d2a80',hurt?'#f9c':'#16062c');
    face([V[0],V[1],V[2],V[3]],hurt?'#fff':'#7a47bd',hurt?'#f9c':'#210a3f');
    face([V[4],V[0],top],'#8d5bd0','#3a1a66');face([V[0],V[1],top],'#b688f2','#4c2483');face([V[1],back,top],'#6a3ca8','#2a1050');
    const L=(u,v)=>pr([-1.01,v,u]),Rt=(u,v)=>pr([u,v,1.01]);
    skin.forEach(([u,v,r],i)=>{const p=(i%2?L:Rt)(u*.95,v*.95);dot(p[0],p[1],S*.012+r*S*.028,r>.5?'rgba(190,150,255,.22)':'rgba(10,0,25,.4)');});
    // глаз на левой грани
    const c=L(0,-.15),ring=(rx,ry)=>Array.from({length:28},(_,i)=>{const a=i/28*TAU;return L(Math.cos(a)*rx,Math.sin(a)*ry*Math.abs(Math.sin(a))**.3-.15);});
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
    const gape=1+Math.sin(f/33)*.12+(roar?.5:0),N2=14;
    const up=u=>-.02-.38*(1-u*u),lo=u=>-.02+.62*(1-u*u)*gape,us=Array.from({length:N2+1},(_,i)=>(i/N2*2-1)*.9);
    const mouth=us.map(u=>Rt(u,up(u/.9))).concat(us.slice().reverse().map(u=>Rt(u,lo(u/.9))));
    fill(mouth,radial(...Rt(0,.2),S,'#4a0536','#070008'));line([...mouth,mouth[0]],'#8e4fc0',S*.07);
    for(let i=1;i<N2;i++){const u=us[i],h=(i%2?.3:.19);[[up,h],[lo,-h*.75]].forEach(([fn,len])=>fill([Rt(u-.06,fn(u/.9)),Rt(u+.06,fn(u/.9)),Rt(u+.02,fn(u/.9)+len*(1-Math.abs(u)*.5))],grad(...Rt(u,fn(u/.9)),...Rt(u,fn(u/.9)+len),'#c9b68f','#fffdf2')));}
    const t0=Rt(0,lo(0)-.2),wag=Math.sin(f/22)*S*.22,tip=[t0[0]+wag,t0[1]+S*1.7];
    s.beginPath();s.moveTo(t0[0]-S*.2,t0[1]);s.bezierCurveTo(t0[0]-S*.25,t0[1]+S*.8,tip[0]-S*.2,tip[1]-S*.4,...tip);s.bezierCurveTo(tip[0]+S*.1,tip[1]-S*.6,t0[0]+S*.3,t0[1]+S*.7,t0[0]+S*.2,t0[1]);
    s.fillStyle=grad(...t0,...tip,'#4b0d5e','#c043c9','#3a0750');s.fill();line([t0,[(t0[0]+tip[0])/2,(t0[1]+tip[1])/2],tip],'rgba(40,0,50,.6)',2);
    dot(tip[0],tip[1]+(f%70)*S*.012,S*.045,'rgba(220,150,255,.7)');
  }
  function frame(){
    f++;if(hurt)hurt--;if(roar)roar--;if(shake)shake*=.85;
    s.save();s.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
    s.fillStyle=grad(0,0,0,H,'#0a0218','#1d0838','#07010f');s.fillRect(-20,-20,W+40,H+40);
    for(let i=0;i<4;i++){const x=W*(.5+.5*Math.sin(f/(300+i*90)+i*2)),y=H*(.2+i*.22),r=W*.7;dot(x,y,r,radial(x,y,r,`hsla(${255+i*25},90%,45%,.28)`,'transparent'));}
    for(let i=0;i<90;i++){dot(i*97%W,(i*173+f*(i%3+1)*.1)%H,(i%7?0.8:1.8)*(1+Math.sin(f/15+i)*.4),'#e8d8ff');}
    if(Math.random()<.06)stars.push({x:Math.random()*W*1.4,y:-20});
    stars=stars.filter(p=>{p.x-=6;p.y+=9;line([[p.x,p.y],[p.x+50,p.y-75]],grad(p.x,p.y,p.x+50,p.y-75,'#fff','transparent'),2);return p.y<H;});
    // волны и молнии
    if(f%200<60){const r=(f%200)*W/90;s.beginPath();s.arc(W/2,H*.31,r,0,TAU);s.strokeStyle=`rgba(190,130,255,${.5-(f%200)/120})`;s.lineWidth=3;s.stroke();}
    if(f%260<7){let x=(Math.floor(f/260)*137)%W;const p=[[x,0]];for(let y=40;y<H*.5;y+=40)p.push([x+=Math.random()*50-25,y]);line(p,'rgba(220,190,255,.8)',2);}
    if(!dead){s.shadowColor='#a05cff';s.shadowBlur=8;boss();s.shadowBlur=0;}
    // атаки по боссу
    shots=shots.filter(p=>{p.t+=.06;const q=t=>[p.x+(W/2-p.x)*t+Math.sin(t*3.14)*p.bend,p.y+(H*.31-p.y)*t];line([q(Math.max(0,p.t-.25)),q(Math.max(0,p.t-.12)),q(p.t)],p.col,5);dot(...q(p.t),7,'#fff');
      if(p.t>=1){hurt=6;shake=14;noise(.2,500,.35);for(let i=0;i<10;i++)nums.push({x:W/2,y:H*.31,vx:Math.random()*10-5,vy:Math.random()*10-5,life:25,col:p.col});return false;}return true;});
    nums=nums.filter(p=>{p.x+=p.vx;p.y+=p.vy;if(p.text){s.font='bold 26px Georgia';s.fillStyle=p.col;s.fillText(p.text,p.x,p.y);}else dot(p.x,p.y,p.life/6,p.col);return --p.life>0;});
    // босс огрызается: тёмный залп в поле выбивает клетку
    if(!dead&&f%480===440){roar=40;noise(.9,160,.8);}
    if(!dead&&(f%480===479||f%170===0)){const r=rows[1+rnd(3)],t=r&&r.filter(Boolean)[0|Math.random()*r.filter(Boolean).length];if(t){shake=10;const x=r.indexOf(t);parts.push({x:x*cell,y:rows.indexOf(r)*cell-off,vx:x<N/2?-6:6,vy:-4,col:COLS[t.c],r:cell*.8,life:60});r[x]=null;}}
    s.restore();
    const ratio=rows.flat().filter(Boolean).length/(N*rows.length);
    off+=.25+Math.max(0,.72-ratio)*3;if(off>=cell){rows.shift().forEach((t,x)=>{if(t)for(let i=0;i<6;i++)parts.push({x:x*cell+rnd(cell),y:rnd(8),vx:Math.random()*4-2,vy:-Math.random()*4,col:COLS[t.c],r:4,life:25});});rows.push(row(rows));off-=cell;sel=down=null;}
    if(!dead&&f%18===0){const m=matches();if(m.size){
      rows.forEach((r,y)=>r.forEach((t,x)=>{if(m.has(t)&&x%2===0)shots.push({x:bc.offsetLeft+x*cell+cell/2,y:bc.offsetTop+y*cell-off,t:0,bend:Math.random()*160-80,col:COLS[t.c]});}));
      rows.forEach(r=>destroy(r,m));hp-=m.size*15;nums.push({x:W/2-30+rnd(60),y:H*.2,vx:0,vy:-1.5,life:45,col:'#ffd36b',text:'−'+m.size*15});
      if(hp<=0){dead=true;fanfare();shake=30;for(let i=0;i<150;i++)nums.push({x:W/2,y:H*.31,vx:Math.random()*16-8,vy:Math.random()*16-8,life:80,col:COLS[i%4]});toast('ПОБЕДА');setTimeout(()=>{if(o.isConnected)stop();},4000);}}}
    o.querySelector('.hp i').style.width=Math.max(0,hp/30)+'%';
    b.clearRect(0,0,bc.width,bc.height);
    rows.forEach((r,y)=>r.forEach((t,x)=>{if(!t)return;t.dx*=.82;t.dy*=.82;const X=x*cell+t.dx,Y=y*cell-off+t.dy,on=sel&&sel.y===r&&sel.x===x;
      const g=b.createLinearGradient(X,Y,X,Y+cell);g.addColorStop(0,'#4a2680');g.addColorStop(1,'#1a0833');b.fillStyle=g;b.fillRect(X+2,Y+2,cell-4,cell-4);
      b.strokeStyle=on?'#fff':`rgba(176,128,255,${.6+Math.sin(f/20+x+y)*.3})`;b.lineWidth=on?3:1.5;b.strokeRect(X+2,Y+2,cell-4,cell-4);
      b.drawImage(img[t.c],X+cell*.1,Y+cell*.1,cell*.8,cell*.8);}));
    parts=parts.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.3;b.globalAlpha=Math.min(1,p.life/20);b.fillStyle=p.col;b.fillRect(p.x,p.y,p.r,p.r);b.globalAlpha=1;return --p.life>0;});
    if(o.isConnected)raf=requestAnimationFrame(frame);
  }
  frame();
}
addEventListener('load',()=>{if(location.hash==='#boss'){$('gate').addEventListener('click',()=>setTimeout(()=>{$('menu').hidden=false;openGame(0,4);},100),{once:true});}});
