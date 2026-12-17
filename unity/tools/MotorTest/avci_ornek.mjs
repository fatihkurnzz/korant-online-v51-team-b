// Her rota aynı başlangıç durumundan çalıştırılır. Bütün savaş kararları ortak motordan gelir.
import { MemoryStore } from '../../../oyun-son/shared/memstore.js';
import { charOp } from '../../../oyun-son/shared/account.js';
import { dispatch } from '../../../oyun-son/shared/world.js';
import { botPlayer } from '../../../oyun-son/shared/bots.js';
import { rng } from '../../../oyun-son/shared/rng.js';
import { Battle } from '../../../oyun-son/shared/battle.js';
import { setupOf } from '../../../oyun-son/shared/modes.js';
import { avciResultKind } from '../../../oyun-son/shared/avci.js';
import assert from 'node:assert/strict';
const basla=Date.UTC(2027,0,15,1),out=[];
for(const race of ['sancak','ocak']) for(let t=0;t<8;t++) {
  const kod=t.toString(2).padStart(3,'0'),route=[...kod].map(Number),seed=race==='ocak'?1:0;
  let now=basla,n=0,store=new MemoryStore();
  function env() {
    const rand=rng(++n), z=rng((n^0x5bd1e995)>>>0);
    return {now,rand,nonce:()=>Math.floor(z()*4294967296),kor:true,localRunes:true,guard:false,bots:true,acct:'local'};
  }
  const act=(type,extra={})=>dispatch(store,1,{type,...extra},env());
  const ornek=botPlayer(seed,65,1,race);
  await charOp(store,'local','char.create',{name:'Elara',race,cls:ornek.heroes.h0.cls},env());
  await act('ping');
  const d=store.dump(),p=d.players[0].state;
  if(seed>0) for(const k of ['heroes','items','lvl','nextItem']) p[k]=ornek[k];
  p.tut.end=now;
  p.lvl=seed>0?65:25;
  p.daily.well=1;
  store.load(d);
  const v={race,kod,ilk:JSON.stringify(store.dump()),n,now,adim:[]};
  const b=(await act('battle.start',{mode:'well',route})).state.battle;
  assert.deepEqual(b.opts.avci.route,route);
  assert.equal(b.waves.at(-1).filter(x=>x.captain).length,1);
  v.kurulum=JSON.stringify(setupOf(b));
  if(![0,7].includes(t)){out.push(v);continue;}
  const m=new Battle(setupOf(b));
  let r=m.advance();
  while(!r.over && v.adim.length<420){
    const [id,h]=m.autoChoice(),c=[id,h??0];
    now+=1500;
    const {result:{nz}}=await act('battle.act',{id:b.id,i:v.adim.length,c});
    r=m.advance(c,nz);
    v.adim.push({c,nz});
  }
  now+=6000;
  const {result:q,state:s}=await act('battle.finish',{id:b.id,actions:[]});
  assert.equal(q.win,q.cleared>0);
  assert.equal(s.daily.well,2);
  assert.equal(s.wellBest,q.cleared);
  assert.equal(q.loot.filter(x=>x.t==='stone').reduce((a,x)=>a+x.n,0),q.cleared);
  out.push({...v,q,tur:avciResultKind(q.cleared),son:JSON.stringify(store.dump())});
}
console.log(JSON.stringify(out));
