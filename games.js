const COL=['#c0392b','#e6a23c','#3f8f5a','#2f6fa8','#b8739d'];
let mgStop=()=>{};
function openGame(n){
  mgStop(); mgStop=()=>{};
  const m=$('mg'); m.hidden=false;
  m.innerHTML=`<header><b></b><span></span><button data-a="new">Заново</button><button data-a="x">Закрыть</button></header><div class="field"></div>`;
  m.querySelector('header').onclick=e=>{const a=e.target.dataset.a; if(!a) return; play('touch'); if(a==='new') openGame(n); else {mgStop(); m.hidden=true;}};
  m.querySelector('b').textContent=['Три в ряд','Лови киноплёнку','Коктейли'][n];
  [match3,catcher,drinks][n](m.querySelector('.field'),t=>m.querySelector('span').textContent=t);
}
function match3(el,info){
  const N=7, rnd=()=>Math.random()*5|0; let g=[],pick=null,score=0,moves=20,busy=false;
  const shape=['circle(48%)','polygon(50% 0,100% 100%,0 100%)','inset(6% round 12%)','polygon(50% 0,100% 50%,50% 100%,0 50%)','polygon(50% 0,100% 38%,82% 100%,18% 100%,0 38%)'];
  const find=()=>{const s=new Set();for(let i=0;i<N*N;i++){const x=i%N;for(const d of [1,N]){if(d===1&&x>N-3||i+2*d>=N*N)continue;if(g[i]>=0&&g[i]===g[i+d]&&g[i]===g[i+2*d])[i,i+d,i+2*d].forEach(k=>s.add(k));}}return s;};
  do g=Array.from({length:N*N},rnd); while(find().size);
  el.innerHTML='<div class="grid"></div>'; const grid=el.firstChild;
  const draw=()=>{grid.innerHTML=g.map((c,i)=>`<button data-i="${i}" class="${i===pick?'on':''}">${c<0?'':`<i style="background:${COL[c]};clip-path:${shape[c]}"></i>`}</button>`).join('');info(score>=300?'Победа!':moves?`Очки ${score}/300, ходы ${moves}`:`Ходы кончились: ${score}`);};
  const swap=(a,b)=>[g[a],g[b]]=[g[b],g[a]];
  grid.onclick=async e=>{
    const b=e.target.closest('button'); if(!b||busy||!moves||score>=300) return; const i=+b.dataset.i;
    const near=pick!==null&&(Math.abs(pick-i)===N||Math.abs(pick-i)===1&&(pick/N|0)===(i/N|0));
    if(!near){pick=i;return draw();}
    const a=pick; pick=null; swap(a,i); let s=find();
    if(!s.size){swap(a,i);return draw();}
    moves--; busy=true;
    while(s.size){
      score+=s.size*10; s.forEach(k=>g[k]=-1); draw(); await wait(250);
      for(let x=0;x<N;x++){const col=[];for(let y=N-1;y>=0;y--)if(g[y*N+x]>=0)col.push(g[y*N+x]);for(let y=N-1,k=0;y>=0;y--,k++)g[y*N+x]=k<col.length?col[k]:rnd();}
      draw(); await wait(250); s=find();
    }
    busy=false;
  };
  draw();
}
function catcher(el,info){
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
    items=items.filter(o=>{o.y+=2.6+score*.08; if(o.y>420&&o.y<450&&Math.abs(o.x-x)<42){score++;play('touch');return false;} if(o.y>580){miss++;return false;} return true;});
  }
  function draw(){
    box('#2b1b10',0,0,360,560); box('#4a2f17',0,540,360,20);
    items.forEach(o=>{dot('#c79655',o.x,o.y,18);for(let k=0;k<4;k++)dot('#140b05',o.x+Math.cos(k*1.57+o.y/30)*10,o.y+Math.sin(k*1.57+o.y/30)*10,4);});
    const leg=Math.abs(to-x)>3?Math.sin(t/4)*7:0;
    box('#3b2a1c',x-12+leg,515,9,26); box('#3b2a1c',x+3-leg,515,9,26); box('#9a4a2c',x-16,485,32,34);
    dot('#f0c9a0',x,472,15); dot('#5a3418',x,464,13);
    box('#b8854a',x-34,438,68,8); box('#8a5a2b',x-28,446,6,44); box('#8a5a2b',x+22,446,6,44);
    info(score>=20?'Победа!':miss>=3?`Конец: поймано ${score}`:`Поймано ${score}/20, промахи ${miss}/3`);
  }
  (function loop(now=last){acc=Math.min(acc+now-last,100);last=now;while(acc>16&&score<20&&miss<3){step();acc-=16.7;}draw();raf=requestAnimationFrame(loop);})();
}
function drinks(el,info){
  const all=[0,1,2,3].flatMap(c=>[c,c,c,c]); let from=null,moves=0;
  for(let i=15;i>0;i--){const j=Math.random()*(i+1)|0;[all[i],all[j]]=[all[j],all[i]];}
  const t=[0,1,2,3].map(i=>all.slice(i*4,i*4+4)).concat([[],[]]);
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
