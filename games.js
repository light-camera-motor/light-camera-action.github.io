let mgStop=()=>{};
// уровень 2 открывается после сценария 1, уровень 3 после сценария 2
const maxLevel=()=>flag('-done2')?3:passed()?2:1;
function openGame(n,lv=1){
  mgStop(); mgStop=()=>{};
  const m=$('mg'); m.hidden=false;
  m.innerHTML=`<header><b></b><button data-a="new">Заново</button><button data-a="x">Закрыть</button><nav>${[1,2,3].map(l=>`<button data-l="${l}" class="${l===lv?'on':''}" ${l>maxLevel()?'disabled':''}>Уровень ${l}${l>maxLevel()?`<small>после сценария ${l-1}</small>`:''}</button>`).join('')}</nav><span></span></header><div class="field"></div>`;
  m.querySelector('header').onclick=e=>{const b=e.target.closest('button'); if(!b) return; play('touch'); if(b.dataset.a==='x'){mgStop(); m.hidden=true;} else openGame(n,+b.dataset.l||lv);};
  m.querySelector('b').textContent=['Три в ряд','Лови киноплёнку','Коктейли'][n];
  [match3,catcher,drinks][n](m.querySelector('.field'),t=>m.querySelector('span').textContent=t,lv);
}
const ICON=[
 '<path d="M5 11H27V26H5ZM4 5L26 3L27 8L5 10Z"/><path d="M9 5l4 4M16 4l4 4" stroke="#2b1b10" stroke-width="2"/>',
 '<circle cx="16" cy="16" r="12"/><g fill="#2b1b10"><circle cx="16" cy="9" r="3"/><circle cx="16" cy="23" r="3"/><circle cx="9" cy="16" r="3"/><circle cx="23" cy="16" r="3"/></g>',
 '<path d="M3 10H10L13 6H20L23 10H29V26H3Z"/><circle cx="16" cy="18" r="6" fill="#2b1b10"/><circle cx="16" cy="18" r="3"/>',
 '<path d="M5 6Q16 11 27 6Q29 24 16 29Q3 24 5 6Z"/><path d="M9 14q3-3 6 0M17 14q3-3 6 0M11 21q5 5 10 0" fill="none" stroke="#2b1b10" stroke-width="2"/>',
 '<path d="M16 2L20 12L30 12L22 19L25 29L16 23L7 29L10 19L2 12L12 12Z"/>'];
const TINT=['#e8d5b0','#f0b04a','#8fbf7f','#7fb0d8','#e08a8a'];
const MARK={h:'↔',v:'↕',b:'✹'};
function match3(el,info,lv){
  const N=7, goal=[500,900,1500][lv-1]; let moves=[20,20,22][lv-1], score=0, busy=false, dead=false, pick=null, down=null;
  el.innerHTML='<div class="film"><div class="board"></div></div>'; const board=el.firstChild.firstChild; mgStop=()=>dead=true;
  const g=Array(N*N);
  const place=(p,i,row=i/N|0)=>p.el.style.transform=`translate(${i%N*100}%,${row*100}%)`;
  const paint=p=>{p.el.innerHTML=p.s==='x'?'<div class="tile proj">🎞</div>':`<div class="tile ${p.s?'special':''}"><svg viewBox="0 0 32 32" fill="${TINT[p.c]}">${ICON[p.c]}</svg>${p.s?`<em>${MARK[p.s]}</em>`:''}</div>`;};
  const make=c=>{const p={c,s:'',el:document.createElement('div')};p.el.className='piece';paint(p);board.appendChild(p.el);return p;};
  const rnd=()=>Math.random()*5|0;
  for(let i=0;i<N*N;i++){let c;do c=rnd();while(i%N>1&&g[i-1].c===c&&g[i-2].c===c||i>=2*N&&g[i-N].c===c&&g[i-2*N].c===c);g[i]=make(c);place(g[i],i);}
  const status=()=>info(score>=goal?'Победа!':moves?`Очки ${score}/${goal}, ходы ${moves}`:`Ходы кончились: ${score}/${goal}`);
  const runs=()=>{const out=[];for(const d of [1,N])for(let i=0;i<N*N;i++){const same=(a,b)=>g[a].c>=0&&g[a].c===g[b].c, ok=k=>k<N*N&&(d===N||(k/N|0)===(i/N|0));
    if((d===1?i%N:i>=N)&&same(i-d,i))continue; const r=[i];while(ok(r.at(-1)+d)&&same(i,r.at(-1)+d))r.push(r.at(-1)+d); if(r.length>2)out.push({r,d});}return out;};
  // бонусы: 4 в ряд — плёнка (линия), уголок — вспышка (3×3), 5 в ряд — проектор (весь цвет)
  async function resolve(moved,forced){
    let chain=1;
    while(!dead){
      const found=runs(), kill=new Set(forced||[]), born=new Map();
      found.forEach(({r,d})=>{r.forEach(i=>kill.add(i));
        const cross=r.find(i=>found.some(o=>o.d!==d&&o.r.includes(i)));
        const at=r.find(i=>moved.includes(i))??cross??r[1];
        if(r.length>4)born.set(at,'x'); else if(cross!==undefined){if(!born.has(cross))born.set(cross,'b');} else if(r.length===4)born.set(at,d===1?'h':'v');});
      if(!kill.size) break;
      for(const i of kill){const p=g[i], x=i%N, y=i/N|0; if(!p.s||born.has(i))continue;
        const col=p.s==='x'?rnd():-1;
        g.forEach((q,k)=>{const a=k%N,b=k/N|0; if(p.s==='h'&&b===y||p.s==='v'&&a===x||p.s==='b'&&Math.abs(a-x)<2&&Math.abs(b-y)<2||q.c===col&&p.s==='x')kill.add(k);});}
      born.forEach((s,i)=>{kill.delete(i);g[i].s=s;if(s==='x')g[i].c=-1;paint(g[i]);});
      score+=kill.size*10*chain++; play('touch'); status();
      const gone=[...kill].map(i=>g[i]); gone.forEach(p=>p.el.classList.add('pop')); await wait(280); gone.forEach(p=>p.el.remove()); kill.forEach(i=>g[i]=null);
      for(let x=0;x<N;x++){
        const col=[];for(let y=N-1;y>=0;y--)if(g[y*N+x])col.push(g[y*N+x]);
        const fresh=N-col.length;
        for(let y=N-1,k=0;y>=0;y--,k++){let p=col[k]; if(!p){p=make(rnd());place(p,y*N+x,y-fresh);void p.el.offsetWidth;} g[y*N+x]=p;place(p,y*N+x);}
      }
      await wait(380); moved=[]; forced=null;
    }
  }
  const swap=(a,b)=>{[g[a],g[b]]=[g[b],g[a]];place(g[a],a);place(g[b],b);};
  async function move(a,b){
    if(busy||!moves||score>=goal) return; busy=true; swap(a,b); await wait(260);
    const x=[a,b].find(i=>g[i].s==='x');
    let forced=null;
    if(x!==undefined){const o=g[x===a?b:a].c; forced=g.map((p,k)=>p.c===o||k===x?k:-1).filter(k=>k>=0); g[x].s='';}
    if(forced||runs().length){moves--; await resolve([a,b],forced);} else {swap(a,b); await wait(260);}
    busy=false; status();
  }
  const cell=e=>{const r=board.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*N|0,y=(e.clientY-r.top)/r.height*N|0;return x>=0&&x<N&&y>=0&&y<N?y*N+x:null;};
  const mark=i=>{g.forEach(p=>p.el.classList.remove('on'));pick=i;if(i!==null)g[i].el.classList.add('on');};
  board.onpointerdown=e=>{const i=cell(e);if(busy||i===null)return;down={i,x:e.clientX,y:e.clientY};board.setPointerCapture(e.pointerId);};
  board.onpointermove=e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.hypot(dx,dy)<20)return;
    const i=down.i, side=Math.abs(dx)>Math.abs(dy), j=i+(side?Math.sign(dx):Math.sign(dy)*N); down=null; mark(null);
    if(j>=0&&j<N*N&&(!side||(j/N|0)===(i/N|0))) move(i,j);};
  board.onpointerup=()=>{if(!down)return;const i=down.i,a=pick;down=null;
    if(a!==null&&(Math.abs(a-i)===N||Math.abs(a-i)===1&&(a/N|0)===(i/N|0))){mark(null);move(a,i);} else mark(i);};
  status();
}
function catcher(el,info,lv){
  const goal=[12,20,28][lv-1], speed=[2.4,3,3.6][lv-1];
  el.innerHTML='<canvas width="360" height="560"></canvas>';
  const c=el.firstChild,g=c.getContext('2d'); let x=180,to=180,items=[],score=0,miss=0,t=0,raf,key=0,last=performance.now(),acc=0;
  c.onpointerdown=c.onpointermove=e=>{const r=c.getBoundingClientRect();to=(e.clientX-r.left)/r.width*360;};
  const kd=e=>key=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:key, ku=()=>key=0;
  addEventListener('keydown',kd); addEventListener('keyup',ku);
  mgStop=()=>{cancelAnimationFrame(raf);removeEventListener('keydown',kd);removeEventListener('keyup',ku);};
  const box=(col,a,b,w,h)=>{g.fillStyle=col;g.fillRect(a,b,w,h);};
  const dot=(col,a,b,r)=>{g.fillStyle=col;g.beginPath();g.arc(a,b,r,0,7);g.fill();};
  function step(){
    t++; to+=key*7; to=Math.max(40,Math.min(320,to)); const dx=(to-x)*.18; x+=dx;
    if(t%55===1) items.push({x:40+Math.random()*280,y:-20});
    items=items.filter(o=>{o.y+=speed+score*.06; if(o.y>420&&o.y<450&&Math.abs(o.x-x)<42){score++;play('touch');return false;} if(o.y>580){miss++;return false;} return true;});
  }
  function draw(){
    box('#2b1b10',0,0,360,560); box('#4a2f17',0,540,360,20);
    items.forEach(o=>{dot('#c79655',o.x,o.y,18);for(let k=0;k<4;k++)dot('#140b05',o.x+Math.cos(k*1.57+o.y/30)*10,o.y+Math.sin(k*1.57+o.y/30)*10,4);});
    const leg=Math.abs(to-x)>3?Math.sin(t/4)*7:0;
    box('#3b2a1c',x-12+leg,515,9,26); box('#3b2a1c',x+3-leg,515,9,26); box('#9a4a2c',x-16,485,32,34);
    dot('#f0c9a0',x,472,15); dot('#5a3418',x,464,13);
    box('#b8854a',x-34,438,68,8); box('#8a5a2b',x-28,446,6,44); box('#8a5a2b',x+22,446,6,44);
    info(score>=goal?'Победа!':miss>=3?`Конец: поймано ${score}`:`Поймано ${score}/${goal}, промахи ${miss}/3`);
  }
  (function loop(now=last){acc=Math.min(acc+now-last,100);last=now;while(acc>16&&score<goal&&miss<3){step();acc-=16.7;}draw();raf=requestAnimationFrame(loop);})();
}
function drinks(el,info,lv){
  const n=lv+2, all=[...Array(n).keys()].flatMap(c=>[c,c,c,c]); let from=null,moves=0;
  for(let i=all.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[all[i],all[j]]=[all[j],all[i]];}
  const t=[...Array(n).keys()].map(i=>all.slice(i*4,i*4+4)).concat([[],[]]);
  el.innerHTML='<div class="bar"></div>'; const bar=el.firstChild;
  const draw=()=>{bar.innerHTML=t.map((g,i)=>`<button data-i="${i}" class="glass${i===from?' on':''}">${g.map(c=>`<i style="background:${COL[c]}"></i>`).join('')}</button>`).join('');
    info(t.every(g=>!g.length||g.length===4&&g.every(c=>c===g[0]))?'Победа!':`Переливаний: ${moves}`);};
  bar.onclick=e=>{
    const b=e.target.closest('.glass'); if(!b) return; const i=+b.dataset.i;
    if(from===null){if(t[i].length) from=i; return draw();}
    const a=t[from],z=t[i],c=a[a.length-1];
    if(i!==from&&z.length<4&&(!z.length||z[z.length-1]===c)){while(z.length<4&&a[a.length-1]===c) z.push(a.pop()); moves++; play('touch');}
    from=null; draw();
  };
  draw();
}
