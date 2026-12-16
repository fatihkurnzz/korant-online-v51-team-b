import { Battle } from '../shared/battle.js';
import { N, match, options } from '../shared/muhur.js';
import { unitImg, esc, hooks } from './ui-core.js';

import { S } from './api.js';
import { sprUrl } from './karakter-png.js';

function figure(u, mine) {
  const src=mine && u.cls && sprUrl(S.faction,u.cls,S.char?.look?.gender ?? S.char?.gender ?? 'm');
  return src ? `<img class="rune-face" src="${esc(src)}" alt="" draggable="false">` : unitImg(u,'rune-face',true);
}

const names=['Vuruş','Mana','Şifa','Kalkan','Yetenek'];
const gem=k=>`<i class="stone s${k}" aria-hidden="true"></i>`;
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));

export async function runeBattle({setup,auto,step,onDone,onExit}) {
  const b=new Battle(setup), actions=[];
  b.advance();
  const room=document.createElement('section');
  room.id='rune-room';
  room.setAttribute('aria-label','Mühürlü Oda');
  room.innerHTML=`<aside><div class="team"></div>
    <output aria-live="polite"></output><div class="key">${names.map((n,k)=>`<span>${gem(k)}${n}</span>`).join('')}</div></aside>
    <div class="slab" role="group" aria-label="Mühür taşları"></div>
    <aside><div class="enemy"></div>
    <div class="tools"><button class="hint">İpucu</button><button class="auto">Oto</button><button class="leave">Çekil</button></div></aside>`;
  document.getElementById('modal').before(room);
  const get=q=>room.querySelector(q), board=get('.slab'), message=get('output');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let selected=-1,busy=false,timer,drag;
  const buttons=Array.from({length:N*N},(_,i)=>{
    const btn=document.createElement('button');
    btn.type='button';btn.dataset.pos=i;
    board.append(btn);
    btn.onclick=()=>pick(i);
    return btn;
  });
  function draw(grid,lit=[]) {
    buttons.forEach((el,i)=>{
      const k=grid[i];
      if(el.dataset.color!==String(k)){
        el.dataset.color=k;
        el.innerHTML=gem(k);
        el.setAttribute('aria-label',names[k]+', '+(Math.floor(i/N)+1)+'. satır, '+(i%N+1)+'. sütun');
      }
      el.setAttribute('aria-pressed',String(i===selected));
      el.classList.toggle('shine',lit.includes(i));
    });
  }
  const previous = new Map();
  function stats() {
    for(const [side,target] of [['A','.team'],['B','.enemy']]) {
      const list=b.units.filter(u=>u.side===side && !u.mon);
      const u=side==='A' ? b.pending||list[0] : list.find(v=>v.alive&&v.boss)||list.find(v=>v.alive)||list[0];
      if(!u)continue;
      const total=key=>list.reduce((n,v)=>n+Math.max(0,v[key]||0),0);
      const hp=total('hp'),max=total('maxHp');
      const delta=hp-(previous.get(side)??hp);
      previous.set(side,hp);
      get(target).innerHTML=`<div class="figure">${figure(u,side==='A')}</div><div class="vitals"><b>${esc(u.name)}</b>
        <progress aria-label="Toplam can" value="${hp}" max="${max}"></progress>
        <span>${hp} / ${max}</span>${side==='A'&&u.maxMp?`<progress aria-label="Mana" value="${u.mp}" max="${u.maxMp}"></progress>`:''}</div>`;
      if(delta){
        const label=document.createElement('strong');
        label.textContent=(delta>0?'+':'')+delta;
        label.className=delta>0?'gain':'loss';
        get(target).append(label);
        setTimeout(()=>label.remove(),720);
      }
    }
  }
  function ready() { return room.isConnected && !busy && !b.over && document.getElementById('modal').hidden; }
  function schedule(){
    clearTimeout(timer);
    get('.auto').setAttribute('aria-pressed',String(auto));
    if(auto && !b.over && room.isConnected) timer=setTimeout(()=>{
      if(!ready()){schedule();return;}
      const moves=options(b.board);
      move(...moves[0]);
    },650);
  }
  function pick(i){
    if(!ready())return;
    if(selected<0||selected===i){selected=selected===i?-1:i;draw(b.board);return;}
    move(selected,i);
  }
  async function finish(lost=false) {
    clearTimeout(timer);room.remove();
    return onDone(b.over==='A',actions,lost);
  }
  async function move(i,j) {
    if(!ready())return;
    selected=-1;
    const result=match(b.board,i,j,b.seed0,b.moves);
    if(!result){draw(b.board);message.textContent='Komşu iki taşı değiştirerek üçlü oluştur.';return;}
    busy=true;clearTimeout(timer);
    const c=['@rune',i*49+j];
    let nz;
    if(step){
      try {nz=await step(actions.length,c);} catch {return finish(true);}
      if(nz==null)return finish(true);
    }
    actions.push(c);
    hooks.sfx?.('tap','vsStart');
    for(const f of result.frames.slice(0,6)){
      draw(f.grid,f.cells);
      message.textContent=f.longest>=5?'Renk patlaması':f.longest===4?'Hat kırıldı':f.cells.length+' taş';
      await sleep(reduced?35:245);
    }
    b.advance(c,nz);
    draw(b.board);stats();
    const effects=names.filter((_,k)=>result.colors[k]);
    message.textContent=(result.reset?'Tahta yenilendi · ':'')+(result.frames.length>1?result.frames.length+' zincir · ':'')+effects.join(' + ');
    if(b.over){await sleep(420);return finish();}
    busy=false;schedule();
  }
  board.onpointerdown=e=>{
    const el=e.target.closest('button');
    if(!el||!ready()||!e.isPrimary)return;
    drag={i:+el.dataset.pos,x:e.clientX,y:e.clientY,id:e.pointerId};
    el.setPointerCapture(e.pointerId);
  };
  board.onpointercancel=()=>{drag=null;};
  board.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const {i,x,y}=drag;drag=null;
    const rect=board.getBoundingClientRect();
    // Ekranın yönünden bağımsız olarak hareketi tahtanın iki eksenine izdüşür.
    const r=buttons[0].getBoundingClientRect();
    const project=k=>{
      const q=buttons[k].getBoundingClientRect(),a=q.left-r.left,b=q.top-r.top;
      return ((e.clientX-x)*a+(e.clientY-y)*b)/Math.hypot(a,b);
    };
    const dx=project(1),dy=project(N);
    if(Math.max(Math.abs(dx),Math.abs(dy))<rect.width/N*.3)return;
    const btn=buttons[i];
    const stop=ev=>{ev.stopImmediatePropagation();};
    btn.addEventListener('click',stop,{capture:true,once:true});
    setTimeout(()=>btn.removeEventListener('click',stop,true),320);
    move(i,i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*N));
  };
  get('.hint').onclick=()=>{
    if(!ready())return;
    selected=-1;draw(b.board,options(b.board)[0]);message.textContent='Parlayan iki taşı değiştir.';
  };
  get('.auto').onclick=()=>{auto=!auto;schedule();};
  get('.leave').onclick=()=>{if(ready()){auto=false;schedule();onExit();}};
  message.textContent='İki komşu taşı değiştir. Aynı türden en az üç taşı hizala.';
  draw(b.board);stats();
  if(b.over)return finish();
  schedule();
}
