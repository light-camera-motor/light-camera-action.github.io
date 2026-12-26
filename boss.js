const actx=()=>{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();return ctx;};
function noise(dur,freq,vol){
  const c=actx(),b=c.createBuffer(1,c.sampleRate*dur,c.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
  const s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;v.gain.value=vol;s.connect(f).connect(v).connect(c.destination);s.start();
}
const crack=()=>{noise(.18,2600+Math.random()*2000,.9);noise(.4,300,.5);};
function voice(text){
  noise(3,900,.12); noise(4,90,.7);
  const S=window.speechSynthesis;if(!S)return;
  const u=new SpeechSynthesisUtterance(text);u.lang='ru-RU';u.pitch=.1;u.rate=.7;S.cancel();S.speak(u);
}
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
  o.onclick=()=>{if(seen){skip=true;window.speechSynthesis?.cancel();}};
  const show=async(text,cls,ms)=>{
    box.className='poem '+cls;
    box.innerHTML=text.split(' ').map(w=>`<span>${[...w].map(c=>`<b style="animation-delay:-${Math.random()}s">${c}</b>`).join('')}</span>`).join(' ');
    const L=box.querySelectorAll('b');L.forEach(b=>b.style.visibility='hidden');voice(text);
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
function fight(o){
  o.onclick=null;o.style.background='#12041f';window.speechSynthesis?.cancel();
  o.innerHTML=`<canvas id="sky"></canvas><button class="eyebtn">${$('back').innerHTML}</button><div class="hp"><i></i></div><canvas id="tiles"></canvas>`;
  setMusic('boss_1',800);
  const sky=o.querySelector('#sky'),s=sky.getContext('2d'),bc=o.querySelector('#tiles'),b=bc.getContext('2d');
  const W=sky.width=180,H=sky.height=Math.round(180*innerHeight/innerWidth);
  const N=6,cell=Math.floor(Math.min(innerWidth*.94/N,innerHeight*.4/5,74)),R=6;bc.width=cell*N;bc.height=cell*5;
  const img=ICON.map((d,i)=>{const m=new Image();m.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="64" height="64" fill="${TINT[i]}">${d}</svg>`);return m;});
  const tile=()=>({c:Math.random()*5|0,dx:0,dy:0});
  const row=r=>{const a=[];for(let x=0;x<N;x++){let t;do t=tile();while(x>1&&a[x-1].c===t.c&&a[x-2].c===t.c||r.length>1&&r.at(-1)[x].c===t.c&&r.at(-2)[x].c===t.c);a.push(t);}return a;};
  const rows=[];for(let i=0;i<R;i++)rows.push(row(rows));
  let off=0,hp=2000,parts=[],raf,f=0,mx=W/2,my=H,sel=null,hurt=0,tw=0,stars=[],dead=false;
  const stop=()=>{cancelAnimationFrame(raf);o.remove();bossRun=false;removeEventListener('pointermove',look);setMusic('main');};
  const look=e=>{mx=e.clientX/innerWidth*W;my=e.clientY/innerHeight*H;};addEventListener('pointermove',look);
  o.querySelector('.eyebtn').onclick=()=>{play('touch');stop();};
  const burst=(x,y,col,fly)=>{for(let i=0;i<(fly?1:16);i++)parts.push(fly?{x,y,vx:(x<bc.width/2?-1:1)*5,vy:-3,col,r:cell*.7,life:80}:{x:x+(i%4)*cell/4,y:y+(i/4|0)*cell/4,vx:Math.random()*4-2,vy:-Math.random()*3,col,r:cell/6,life:40});};
  const at=e=>{const r=bc.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/cell),y=Math.floor((e.clientY-r.top+off)/cell);return x>=0&&x<N&&rows[y]?{x,y:rows[y],k:y}:null;};
  const matches=()=>{const m=new Set();rows.forEach((r,y)=>r.forEach((t,x)=>{if(x<N-2&&r[x+1].c===t.c&&r[x+2].c===t.c)[0,1,2].forEach(i=>m.add(r[x+i]));if(y<rows.length-2&&rows[y+1][x].c===t.c&&rows[y+2][x].c===t.c)[0,1,2].forEach(i=>m.add(rows[y+i][x]));}));return m;};
  const swap=(p,q)=>{const a=p.y[p.x],c=q.y[q.x];p.y[p.x]=c;q.y[q.x]=a;c.dx=(q.x-p.x)*cell;c.dy=(q.k-p.k)*cell;a.dx=-c.dx;a.dy=-c.dy;};
  const tryMove=(p,q)=>{if(Math.abs(p.x-q.x)+Math.abs(p.k-q.k)!==1)return false;swap(p,q);play('touch');if(!matches().size)setTimeout(()=>swap(q,p),220);return true;};
  let down=null;
  bc.onpointerdown=e=>{down=at(e);if(down&&sel&&tryMove(sel,down)){sel=down=null;}else sel=down;bc.setPointerCapture(e.pointerId);};
  bc.onpointerup=e=>{const q=at(e);if(down&&q&&tryMove(down,q))sel=null;down=null;};
  // босс: вытянутая кубическая головка, глаз на левой грани, рот на правой
  function boss(){
    if(Math.random()<.008)tw=14; if(tw)tw--;
    const jx=tw?Math.random()*8-4:0,jy=tw?Math.random()*5-2:0;
    const yaw=Math.PI/4+Math.sin(f/90)*.18+(tw?.15:0),S=Math.min(W*.24,H*.085),cx=W/2+jx,cy=H*.3+jy+Math.sin(f/40)*2;
    const pr=([x,y,z])=>{const X=x*Math.cos(yaw)+z*Math.sin(yaw),Z=z*Math.cos(yaw)-x*Math.sin(yaw),k=5/(5-Z);return[cx+X*S*k,cy+(y+Z*.2)*S*k,Z];};
    const poly=(pts,col,line='#c79cff')=>{s.beginPath();pts.forEach((p,i)=>s[i?'lineTo':'moveTo'](p[0],p[1]));s.closePath();s.fillStyle=col;s.fill();s.strokeStyle=line;s.lineWidth=1;s.stroke();};
    poly([[cx-S*2.6,cy+S*3],[cx-S*.6,cy+S*1.6],[cx+S*.6,cy+S*1.6],[cx+S*2.6,cy+S*3]],'#1c0b33');
    const V=[[-1,-1.2,1],[1,-1.2,1],[1,1.2,1],[-1,1.2,1],[-1,-1.2,-1],[1,-1.2,-1],[1,1.2,-1],[-1,1.2,-1]].map(pr),top=pr([0,-2.1,0]);
    const face=(ids,col)=>poly(ids.map(i=>V[i]),hurt?'#fff':col);
    face([4,0,3,7],'#2d1452');face([0,1,2,3],'#3d1d6b');
    [[4,5],[5,1],[1,0],[0,4]].map(([a,c])=>[V[a],V[c],top]).sort((a,c)=>a[0][2]+a[1][2]-c[0][2]-c[1][2]).forEach(p=>poly(p,'#51288a'));
    // левая видимая грань: x от -1 до 1 при z=1
    const L=(u,v)=>pr([-1.01,v,u]),Rt=(u,v)=>pr([u,v,1.01]);
    const eye=[];for(let i=0;i<16;i++){const a=i/16*6.283;eye.push(L(Math.cos(a)*.75,Math.sin(a)*.42*Math.abs(Math.sin(a))**.3-.15));}
    poly(eye,'#f4e9ff','#000');
    const e=L(0,-.15),d=Math.hypot(mx-e[0],my-e[1])||1,m=Math.min(d,S*.22),px=e[0]+(mx-e[0])/d*m,py=e[1]+(my-e[1])/d*m*.6;
    poly([[px,py-S*.3],[px+S*.09,py],[px,py+S*.3],[px-S*.09,py]],'#14002b','#ff4bd8');
    poly([Rt(-.85,.05),Rt(0,-.35),Rt(.85,-.15),Rt(0,.6)],'#08000f','#000');
    const tooth=(u,v,h)=>poly([Rt(u-.13,v),Rt(u+.13,v),Rt(u,v+h)],'#fff','#000');
    [-.5,-.2,.1,.4].forEach((u,i)=>{tooth(u,-.17-(i%3)*.04,.25);tooth(u+.1,.4-Math.abs(u)*.3,-.22);});
    const t0=Rt(0,.35),wag=Math.sin(f/25)*4;
    poly([[t0[0]-4,t0[1]],[t0[0]+4,t0[1]],[t0[0]+3+wag,t0[1]+S*1.3],[t0[0]+wag,t0[1]+S*1.9]],'#8b2bb0','#3a0750');
  }
  function frame(){
    f++;if(hurt)hurt--;
    s.fillStyle=`hsl(${270+Math.sin(f/60)*18} 70% 9%)`;s.fillRect(0,0,W,H);
    for(let i=0;i<500;i++){s.fillStyle=`hsl(${260+Math.random()*50} 80% ${20+Math.random()*35}% / .35)`;s.fillRect(Math.random()*W|0,Math.random()*H|0,2,2);}
    if(Math.random()<.08)stars.push({x:Math.random()*W*1.4,y:-5});
    stars=stars.filter(p=>{p.x-=2;p.y+=3;s.fillStyle='#fff';s.fillRect(p.x,p.y,2,2);s.fillStyle='#b98cff88';s.fillRect(p.x+2,p.y-3,2,2);return p.y<H;});
    if(!dead)boss();
    off+=.22;if(off>=cell){rows.shift().forEach((t,x)=>burst(x*cell,0,TINT[t.c]));rows.push(row(rows));off-=cell;sel=down=null;}
    if(f%150===0){const y=1+Math.random()*3|0,x=Math.random()*N|0,t=rows[y][x];burst(x*cell,y*cell-off,TINT[t.c],true);rows[y][x]={...tile(),dy:cell*2};}
    if(!dead&&f%20===0){const m=matches();if(m.size){rows.forEach((r,y)=>r.forEach((t,x)=>{if(m.has(t)){burst(x*cell,y*cell-off,TINT[t.c]);r[x]={...tile(),dy:cell};}}));hp-=m.size*15;hurt=8;noise(.25,500,.4);
      if(hp<=0){dead=true;fanfare();for(let i=0;i<300;i++)parts.push({x:Math.random()*bc.width,y:0,vx:Math.random()*8-4,vy:Math.random()*4,col:'#b98cff',r:6,life:90});toast('ПОБЕДА');setTimeout(()=>{if(o.isConnected)stop();},4000);}}}
    o.querySelector('.hp i').style.width=Math.max(0,hp/20)+'%';
    b.clearRect(0,0,bc.width,bc.height);
    rows.forEach((r,y)=>r.forEach((t,x)=>{t.dx*=.8;t.dy*=.8;const X=x*cell+t.dx,Y=y*cell-off+t.dy;
      b.fillStyle='#2a1248dd';b.fillRect(X+2,Y+2,cell-4,cell-4);b.strokeStyle=sel&&sel.y===r&&sel.x===x?'#fff':'#8d5fd0';b.lineWidth=2;b.strokeRect(X+2,Y+2,cell-4,cell-4);
      b.drawImage(img[t.c],X+cell*.14,Y+cell*.14,cell*.72,cell*.72);}));
    parts=parts.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.2;b.fillStyle=p.col;b.fillRect(p.x,p.y,p.r,p.r);return --p.life>0;});
    if(o.isConnected)raf=requestAnimationFrame(frame);
  }
  frame();
}
addEventListener('load',()=>{if(location.hash==='#boss'){$('gate').addEventListener('click',()=>setTimeout(()=>{$('menu').hidden=false;openGame(0,4);},100),{once:true});}});
