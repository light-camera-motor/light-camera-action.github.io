const COL=['#c0392b','#e6a23c','#3f8f5a','#2f6fa8','#b8739d','#e8d5b0','#6b4fa0'];
const WORDS=['AETERNITAS','PRAETERITUM','STAGNATIO'];
let mgStop=()=>{};
const maxLevel=()=>3; // временно открыты все уровни
const got=n=>{try{return +localStorage.getItem(KEY+'-w'+n)||0}catch(e){return 0}};
function collect(n){
  if(got(n)>=WORDS[n].length) return;
  try{localStorage.setItem(KEY+'-w'+n,got(n)+1)}catch(e){}
  play('scenario'); header(n);
}
const nextLetter=n=>WORDS[n][got(n)]||'';
function toast(t){
  const d=document.createElement('div'); d.className='toast'; d.textContent=t; document.body.appendChild(d); setTimeout(()=>d.remove(),2200);
}
function header(n){ toast(WORDS[n].slice(0,got(n))+(nextLetter(n)?'…':'')); }
function fanfare(){
  ctx=ctx||new (window.AudioContext||window.webkitAudioContext)(); ctx.resume();
  [392,523,659,784].forEach((f,i)=>{const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+i*.14;o.type='triangle';o.frequency.value=f;v.gain.setValueAtTime(.2,t);v.gain.exponentialRampToValueAtTime(.001,t+.6);o.connect(v).connect(ctx.destination);o.start(t);o.stop(t+.6);});
}
let nextT;
const levelButtons=()=>!DEV?'':[1,2,3,4].map(l=>`<button data-l="${l}">${l<4?'Уровень '+l:'Тайный'}</button>`).join('');
function closeGame(){ clearTimeout(nextT); mgStop(); mgStop=()=>{}; $('mg').hidden=true; }
function openGame(n,lv){
  // без кнопок уровней игра продолжается с достигнутого уровня
  let best=1;try{best=+localStorage.getItem(KEY+'-lv'+n)||1}catch(e){}
  lv=lv||best;
  if(lv<4&&lv>best)try{localStorage.setItem(KEY+'-lv'+n,lv)}catch(e){}
  if(n===0&&lv===4){ openGame(0,3); return secret(); }
  closeGame();
  const m=$('mg'); m.hidden=false; let ended=false;
  m.innerHTML=`<button class="eyebtn" aria-label="Выйти">${$('back').innerHTML}</button><header><b>${['Три в ряд','Лови киноплёнку','Коктейли'][n]} · ${lv===4?'тайный уровень':'уровень '+lv}</b><nav>${levelButtons()}</nav><span></span></header><div class="field"></div>`;
  m.querySelector('nav').onclick=e=>{const l=+e.target.dataset.l; if(l){play('touch'); openGame(n,l);}};
  m.querySelector('.eyebtn').onclick=()=>{play('touch');closeGame();};
  const info=t=>{
    m.querySelector('span').textContent=t;
    if(ended) return;
    const win=t.startsWith('Победа'), lose=/^(Ходы кончились|Соперник победил|Конец)/.test(t);
    if(!win&&!lose) return;
    ended=true; if(win) fanfare();
    const next=lose?lv:lv<3?lv+1:lv===3&&!nextLetter(n)?4:0;
    nextT=setTimeout(()=>next?openGame(n,next):closeGame(),2400);
  };
  [match3,catcher,drinks][n](m.querySelector('.field'),info,lv);
}
// . — нет клетки, # — клетка, L — замок
const MAPS=[
 ['#######','#######','#######','#######','#######','#######','#######'],
 ['..####..','.######.','########','##LLLL##','##LLLL##','########','.######.','..####..'],
 ['##....##','###..###','########','.######.','.######.','########','###..###','##....##','########'],
 ['....#....','...###...','..#LLL#..','.##LLL##.','####.####','.##LLL##.','..#LLL#..','...###...','....#....']];
const ICON=[
 '<path d="M5 11H27V26H5ZM4 5L26 3L27 8L5 10Z"/><path d="M9 5l4 4M16 4l4 4" stroke="#2b1b10" stroke-width="2"/>',
 '<circle cx="16" cy="16" r="12"/><g fill="#2b1b10"><circle cx="16" cy="9" r="3"/><circle cx="16" cy="23" r="3"/><circle cx="9" cy="16" r="3"/><circle cx="23" cy="16" r="3"/></g>',
 '<path d="M3 10H10L13 6H20L23 10H29V26H3Z"/><circle cx="16" cy="18" r="6" fill="#2b1b10"/><circle cx="16" cy="18" r="3"/>',
 '<path d="M5 6Q16 11 27 6Q29 24 16 29Q3 24 5 6Z"/><path d="M9 14q3-3 6 0M17 14q3-3 6 0M11 21q5 5 10 0" fill="none" stroke="#2b1b10" stroke-width="2"/>',
 '<path d="M16 2L20 12L30 12L22 19L25 29L16 23L7 29L10 19L2 12L12 12Z"/>'];
const TINT=['#e8d5b0','#f0b04a','#8fbf7f','#7fb0d8','#e08a8a'];
const MARK={h:'↔',v:'↕',b:'✹'};
function match3(el,info,lv){
  const map=MAPS[lv-1], W=map[0].length, H=map.length, goal=[1800,3200,4500,6000][lv-1], vs=lv>2;
  let moves=[30,35,40,45][lv-1], score=0, rival=0, busy=false, botTurn=false, dead=false, pick=null, down=null;
  el.innerHTML='<div class="film"><div class="board"></div></div>'; const board=el.firstChild.firstChild; mgStop=()=>dead=true;
  const cw=Math.min(innerWidth*[.78,.85,.9,.9][lv-1]/W, innerHeight*.56/H, 76);
  board.style.cssText=`width:${cw*W}px;height:${cw*H}px`;
  const N=W*H, ok=i=>i>=0&&i<N&&map[i/W|0][i%W]!=='.';
  const g=Array(N).fill(null), locks=new Set([...map.join('')].flatMap((c,i)=>c==='L'?[i]:[]));
  const place=(p,i,row=i/W|0)=>p.el.style.transform=`translate(${i%W*100}%,${row*100}%)`;
  const paint=p=>{const l=p.letter?`<b>${p.letter}</b>`:'';p.el.innerHTML=p.s==='x'?'<div class="tile proj">🎞</div>':`<div class="tile ${p.s?'special':''}"><svg viewBox="0 0 32 32" fill="${TINT[p.c]}">${ICON[p.c]}</svg>${p.s?`<em>${MARK[p.s]}</em>`:''}${l}</div>`;};
  const rnd=()=>Math.random()*5|0;
  const make=c=>{const p={c,s:'',el:document.createElement('div')};p.el.className='piece';p.el.style.cssText=`width:${cw}px;height:${cw}px`;
    if(Math.random()<.04&&!g.some(q=>q&&q.letter)) p.letter=nextLetter(0); paint(p);board.appendChild(p.el);return p;};
  const lockUI=()=>g.forEach((p,i)=>p&&p.el.firstChild.classList.toggle('locked',locks.has(i)));
  for(let i=0;i<N;i++){if(!ok(i))continue;let c;do c=rnd();while(i%W>1&&g[i-1]?.c===c&&g[i-2]?.c===c||g[i-W]?.c===c&&g[i-2*W]?.c===c);g[i]=make(c);place(g[i],i);}
  lockUI();
  const won=()=>score>=goal&&!locks.size, over=()=>won()||!moves||vs&&rival>=goal;
  const status=()=>info(won()?'Победа!':vs&&rival>=goal?'Соперник победил':!moves?'Ходы кончились':`Вы ${score}/${goal}${vs?`, соперник ${rival}`:''}${locks.size?`, замки ${locks.size}`:''}, ходы ${moves}${botTurn?' (ходит соперник)':''}`);
  const runs=()=>{const out=[];for(const d of [1,W])for(let i=0;i<N;i++){const same=(a,b)=>g[a]&&g[b]&&g[a].c>=0&&g[a].c===g[b].c, next=k=>k<N&&(d===W||(k/W|0)===(i/W|0));
    if((d===1?i%W:i>=W)&&same(i-d,i))continue;const r=[i];while(next(r.at(-1)+d)&&same(i,r.at(-1)+d))r.push(r.at(-1)+d);if(r.length>2)out.push({r,d});}return out;};
  // бонусы: 4 в ряд — плёнка (линия), уголок — вспышка (3×3), 5 в ряд — проектор (весь цвет)
  async function resolve(moved,forced){
    let chain=1;
    while(!dead){
      const found=runs(), kill=new Set(forced||[]), born=new Map();
      found.forEach(({r,d})=>{r.forEach(i=>kill.add(i));
        const cross=r.find(i=>found.some(o=>o.d!==d&&o.r.includes(i))), at=r.find(i=>moved.includes(i))??cross??r[1];
        if(r.length>4)born.set(at,'x');else if(cross!==undefined){if(!born.has(cross))born.set(cross,'b');}else if(r.length===4)born.set(at,d===1?'h':'v');});
      if(!kill.size)break;
      for(const i of kill){const p=g[i],x=i%W,y=i/W|0;if(!p?.s||born.has(i))continue;const col=rnd();
        g.forEach((q,k)=>{if(!q)return;const a=k%W,b=k/W|0;if(p.s==='h'&&b===y||p.s==='v'&&a===x||p.s==='b'&&Math.abs(a-x)<2&&Math.abs(b-y)<2||p.s==='x'&&q.c===col)kill.add(k);});}
      born.forEach((s,i)=>{kill.delete(i);locks.delete(i);g[i].s=s;if(s==='x')g[i].c=-1;paint(g[i]);});
      const pts=kill.size*10*chain++; botTurn?rival+=pts:score+=pts; play('touch');
      // замок ломается первым совпадением, фишка остаётся
      for(const i of kill)if(locks.delete(i))kill.delete(i);
      const gone=[...kill].map(i=>g[i]); gone.forEach(p=>{if(p.letter&&!botTurn)collect(0);p.el.firstChild.classList.add('pop');p.el.classList.add('pop');});
      await wait(280); gone.forEach(p=>p.el.remove()); kill.forEach(i=>g[i]=null);
      for(let x=0;x<W;x++){
        const cells=[];for(let y=H-1;y>=0;y--)if(ok(y*W+x))cells.push(y*W+x);
        // фишки под замком остаются на месте
        const free=cells.filter(i=>!locks.has(i)), col=free.map(i=>g[i]).filter(Boolean), fresh=free.length-col.length;
        free.forEach((i,k)=>{let p=col[k];if(!p){p=make(rnd());place(p,i,(i/W|0)-fresh-1);void p.el.offsetWidth;}g[i]=p;place(p,i);});
      }
      lockUI(); status(); await wait(380); moved=[];forced=null;
    }
  }
  const swap=(a,b)=>{[g[a],g[b]]=[g[b],g[a]];place(g[a],a);place(g[b],b);};
  const free=(a,b)=>g[a]&&g[b]&&!locks.has(a)&&!locks.has(b);
  async function turn(a,b){
    swap(a,b);await wait(260);
    const x=[a,b].find(i=>g[i].s==='x');let forced=null;
    if(x!==undefined){const o=g[x===a?b:a].c;forced=g.flatMap((p,k)=>p&&(p.c===o||k===x)?[k]:[]);g[x].s='';}
    if(forced||runs().length){await resolve([a,b],forced);return true;}
    swap(a,b);await wait(260);return false;
  }
  function botMove(){
    const list=[];for(let a=0;a<N;a++)for(const b of [a+1,a+W]){if(!free(a,b)||b===a+1&&b%W===0)continue;[g[a],g[b]]=[g[b],g[a]];if(runs().length)list.push([a,b]);[g[a],g[b]]=[g[b],g[a]];}
    const value=([a,b])=>{[g[a],g[b]]=[g[b],g[a]];let v=0;runs().forEach(({r})=>{v+=r.length+(r.length>3?6:0);r.forEach(i=>{if(g[i].s)v+=8;if(locks.has(i))v+=2;});});if(g[a].s==='x'||g[b].s==='x')v+=12;[g[a],g[b]]=[g[b],g[a]];return v+Math.random()*.5+Math.max(a,b)/N;};
    return list.map(m=>[value(m),m]).sort((p,q)=>q[0]-p[0])[0]?.[1];
  }
  async function move(a,b){
    if(busy||over()||!free(a,b))return;busy=true;
    if(await turn(a,b)){moves--;
      if(vs&&!won()){botTurn=true;status();await wait(500);const m=botMove();if(m&&!dead)await turn(...m);botTurn=false;}}
    busy=false;status();
  }
  const cell=e=>{const r=board.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*W),y=Math.floor((e.clientY-r.top)/r.height*H),i=y*W+x;return x>=0&&x<W&&y>=0&&y<H&&g[i]?i:null;};
  const mark=i=>{g.forEach(p=>p?.el.classList.remove('on'));pick=i;if(i!==null)g[i].el.classList.add('on');};
  const near=(a,b)=>Math.abs(a-b)===W||Math.abs(a-b)===1&&(a/W|0)===(b/W|0);
  board.onpointerdown=e=>{const i=cell(e);if(busy||i===null)return;down={i,x:e.clientX,y:e.clientY};board.setPointerCapture(e.pointerId);};
  board.onpointermove=e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.hypot(dx,dy)<20)return;
    const i=down.i,j=i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*W);down=null;mark(null);if(near(i,j))move(i,j);};
  board.onpointerup=()=>{if(!down)return;const i=down.i,a=pick;down=null;if(a!==null&&near(a,i)){mark(null);move(a,i);}else mark(i);};
  status();
}
function catcher(el,info,lv){
  const k=Math.min(lv,3), W=[360,440,540][k-1], H=[560,620,660][k-1], goal=[30,40,50,60][lv-1];
  el.innerHTML=`<canvas width="${W}" height="${H}"></canvas>`;
  const c=el.firstChild,g=c.getContext('2d'), base=H-95;
  c.style.borderRadius=['16px','50% 50% 16px 16px / 12% 12% 16px 16px','40px 40px 12px 12px'][k-1];
  if(k===3) c.style.clipPath='polygon(8% 0,92% 0,100% 12%,96% 50%,100% 88%,92% 100%,8% 100%,0 88%,4% 50%,0 12%)';
  let x=W/2,to=W/2,items=[],score=0,miss=0,t=0,raf,key=0,last=performance.now(),acc=0;
  c.onpointerdown=c.onpointermove=e=>{const r=c.getBoundingClientRect();to=(e.clientX-r.left)/r.width*W;};
  const kd=e=>key=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:key, ku=()=>key=0;
  addEventListener('keydown',kd);addEventListener('keyup',ku);
  mgStop=()=>{cancelAnimationFrame(raf);removeEventListener('keydown',kd);removeEventListener('keyup',ku);};
  const box=(col,a,b,w,h)=>{g.fillStyle=col;g.fillRect(a,b,w,h);};
  const dot=(col,a,b,r)=>{g.fillStyle=col;g.beginPath();g.arc(a,b,r,0,7);g.fill();};
  const planks=()=>k<2?[]:[0,1].map(i=>({x:W/2+Math.sin(t/90+i*3)*(W/2-60),y:170+i*130}));
  const gears=()=>k<3?[]:[{x:W*.28,y:240},{x:W*.72,y:360}];
  const wind=()=>k<3||t%420<270?0:(t/420&1?1:-1);
  const piston=()=>k<3?0:Math.max(0,Math.sin(t/70))*W*.3;
  const gear=(a,b,r,rot)=>{g.save();g.translate(a,b);g.rotate(rot);for(let i=0;i<8;i++){g.rotate(.785);box('#c79655',-5,-r-9,10,12);}dot('#8a5a2b',0,0,r);dot('#2b1b10',0,0,r/3);g.restore();};
  const over=()=>score>=goal||miss>=3;
  function step(){
    const w=wind(); t++; to=Math.max(34,Math.min(W-34,to+key*7)); x+=(to-x)*.18;
    if(k===3){to=Math.max(34,to-.6);x-=.4;}
    if(t%(50-k*5)===1){const r=Math.random();items.push({x:40+Math.random()*(W-80),y:-20,vx:0,type:r<.04&&nextLetter(1)?'letter':r<.27?'bad':'reel'});}
    items=items.filter(o=>{
      o.y+=2.6+lv*.4+score*.02; o.x+=o.vx+w*1.6-(k===3?.5:0); o.vx*=.95;
      planks().forEach(p=>{if(Math.abs(o.y-p.y)<12&&Math.abs(o.x-p.x)<55)o.vx=o.x<p.x?-5:5;});
      gears().forEach(a=>{if(Math.hypot(o.x-a.x,o.y-a.y)<48)o.vx=o.x<a.x?-6:6;});
      const P=piston(); if(P&&Math.abs(o.y-430)<22){if(o.x<P)o.vx=6;if(o.x>W-P)o.vx=-6;}
      o.x=Math.max(18,Math.min(W-18,o.x));
      if(o.y>base-20&&o.y<base+12&&Math.abs(o.x-x)<42){if(o.type==='bad')miss++;else{score++;if(o.type==='letter')collect(1);}play('touch');return false;}
      if(o.y>H+20){if(o.type==='reel')miss++;return false;}return true;});
  }
  function draw(){
    box('#2b1b10',0,0,W,H);
    const scroll=k===3?(t*1.5)%90:0;
    for(let a=-scroll;a<W;a+=90){box('#38240f',a,0,40,H);box('#4a2f17',a+45,H-20,45,20);}
    const w=wind(); if(w){g.globalAlpha=.18;for(let i=0;i<6;i++)box('#ffd99a',0,60+i*80+(t*w)%40,W,14);g.globalAlpha=1;}
    planks().forEach(p=>box('#b8854a',p.x-48,p.y-5,96,10));
    gears().forEach((a,i)=>gear(a.x,a.y,34,t/(i?-25:25)));
    const P=piston(); if(k===3){box('#9a6a35',0,420,P,20);box('#c79655',P-12,412,12,36);box('#9a6a35',W-P,420,P,20);box('#c79655',W-P,412,12,36);}
    items.forEach(o=>{
      if(o.type==='bad'){dot('#000',o.x,o.y,17);g.strokeStyle='#e0533d';g.lineWidth=5;g.beginPath();g.moveTo(o.x-9,o.y-9);g.lineTo(o.x+9,o.y+9);g.moveTo(o.x+9,o.y-9);g.lineTo(o.x-9,o.y+9);g.stroke();}
      else if(o.type==='letter'){dot('#ffd99a',o.x,o.y,18);g.fillStyle='#2b1b10';g.font='bold 24px Georgia';g.textAlign='center';g.fillText(nextLetter(1),o.x,o.y+8);}
      else{dot('#c79655',o.x,o.y,18);for(let i=0;i<4;i++)dot('#140b05',o.x+Math.cos(i*1.57+o.y/30)*10,o.y+Math.sin(i*1.57+o.y/30)*10,4);}});
    const leg=Math.abs(to-x)>3||k===3?Math.sin(t/4)*7:0;
    box('#8a6a48',x-12+leg,H-45,9,26);box('#8a6a48',x+3-leg,H-45,9,26);box('#9a4a2c',x-16,H-75,32,34);
    dot('#f0c9a0',x,H-88,15);dot('#5a3418',x,H-96,13);
    box('#b8854a',x-34,base-24,68,8);box('#8a5a2b',x-28,base-16,6,40);box('#8a5a2b',x+22,base-16,6,40);
    info(score>=goal?'Победа!':miss>=3?`Конец: поймано ${score}`:`Поймано ${score}/${goal}, жизни ${3-miss}. Кляксы не ловить`);
  }
  (function loop(now=last){acc=Math.min(acc+now-last,100);last=now;while(acc>16&&!over()){step();acc-=16.7;}draw();raf=requestAnimationFrame(loop);})();
}
function drinks(el,info,lv){
  const n=[4,6,6,7][lv-1], cap=4, all=[...Array(n).keys()].flatMap(c=>Array(cap).fill(c)); let from=null,moves=0,note='';
  for(let i=all.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[all[i],all[j]]=[all[j],all[i]];}
  const t=[...Array(n).keys()].map(i=>all.slice(i*cap,(i+1)*cap)).concat([[],[]]), L=t.length;
  let hidden=[0,0].map(()=>Math.random()*n|0);
  const gearLv=lv>2, echo=()=>lv>1?moves%L:-1;
  // на шестерне две верхние позиции запечатаны
  const frozen=i=>gearLv&&((i+moves)%L===0||(i+moves)%L===1);
  el.innerHTML=`<div class="film"><div class="bar${gearLv?' wheel':''}">${gearLv?`<svg viewBox="0 0 100 100">${gear(50,50,38,16,'')}</svg>`:''}${t.map((_,i)=>`<button data-i="${i}" class="glass"></button>`).join('')}</div></div>`;
  const bar=el.firstChild.firstChild, btn=[...bar.querySelectorAll('.glass')];
  const fits=(a,z)=>a!==z&&t[a].length&&t[z].length<cap&&(!t[z].length||t[z].at(-1)===t[a].at(-1));
  const done=g=>g.length===cap&&g.every(c=>c===g[0]);
  const draw=()=>{
    btn.forEach((b,i)=>{
      b.innerHTML=t[i].map(c=>`<i style="background:${COL[c]}"></i>`).join('');
      b.className='glass'+(i===from?' on':'')+(i===echo()?' echo':'')+(frozen(i)?' frozen':'');
      if(gearLv){const a=(i+moves)/L*6.283-1.9;b.style.left=50+39*Math.cos(a)+'%';b.style.top=50+39*Math.sin(a)+'%';}
    });
    info(t.every(g=>!g.length||done(g))?'Победа!':`Переливаний: ${moves}. ${lv>1?'Светящийся бокал перельётся сам. ':''}${note}`);
  };
  bar.onclick=e=>{
    const b=e.target.closest('.glass');if(!b)return;const i=+b.dataset.i;
    if(frozen(i)) return;
    if(from===null){if(t[i].length)from=i;return draw();}
    if(fits(from,i)){
      const a=from,c=t[a].at(-1),e2=echo(); while(fits(a,i)&&t[a].at(-1)===c)t[i].push(t[a].pop()); play('touch');
      if(e2>=0&&e2!==i){const z=t.findIndex((_,k)=>k!==a&&fits(e2,k));if(z>=0)t[z].push(t[e2].pop());}
      moves++; note='';
      if(gearLv&&moves%5===0){
        const x=moves%L,y=(x+L/2|0)%L,mix=[...t[x],...t[y]].sort(()=>Math.random()-.5),k=t[x].length;
        t[x]=mix.slice(0,k);t[y]=mix.slice(k);note='Два бокала разбились!';crack();
        [x,y].forEach(j=>btn[j].animate([{rotate:'-25deg'},{rotate:'25deg'},{rotate:'0deg'}],{duration:500}));
      }
      t.forEach(g=>{if(done(g)&&hidden.includes(g[0])){hidden=hidden.filter(v=>v!==g[0]);collect(2);}});
    }
    from=null;draw();
  };
  draw();
}
