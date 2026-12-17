// Geçici yerel dünyalar. İlk örnek kapanıştan 1 ms önce başlar.
import { MemoryStore } from '../../../oyun-son/shared/memstore.js';
import { charOp } from '../../../oyun-son/shared/account.js';
import { dispatch } from '../../../oyun-son/shared/world.js';
import { botPlayer } from '../../../oyun-son/shared/bots.js';
import { rng } from '../../../oyun-son/shared/rng.js';
import { Battle } from '../../../oyun-son/shared/battle.js';
import { setupOf } from '../../../oyun-son/shared/modes.js';
import { RULES } from '../../../oyun-son/shared/rules.js';
import assert from 'node:assert/strict';
const basla=Date.UTC(2027,0,15,1),out=[];
for(const race of ['sancak','ocak']) for(const seed of [0,1]) {
  let now=basla+(seed?0:3599999),n=0,store=new MemoryStore();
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
  p.lvl=seed>0?65:12;
  p.daily.akin=2;
  store.load(d);
  const v={race,seed,ilk:JSON.stringify(store.dump()),n,now,adim:[]};
  const durum=await act('akin.view');
  assert.equal(durum.result.used,2);
  assert.equal(durum.result.open,true);
  const b=(await act('battle.start',{mode:'akin'})).state.battle;
  const m=new Battle(setupOf(b));
  let r=m.advance();
  while(!r.over && v.adim.length<145){
    const [id,h]=m.autoChoice(),c=[id,h??0];
    now+=1500;
    const {result:{nz}}=await act('battle.act',{id:b.id,i:v.adim.length,c});
    r=m.advance(c,nz);
    v.adim.push({c,nz});
  }
  now+=6000;
  const {result:q,state:s}=await act('battle.finish',{id:b.id,actions:[]});
  const R=RULES.akin;
  assert.equal(q.score,m.summary().kills.length*R.perKill+(r.over==='A'?R.win:0));
  assert.equal(q.win,q.score>0);
  assert.equal(q.loot.find(x=>x.t==='san')?.n??0,Math.floor(q.score/20));
  assert.equal(q.loot.some(x=>x.t==='stone'&&x.g===1&&x.n===1),q.score>=R.stoneAt);
  assert.equal(q.loot.some(x=>x.t==='ember'&&x.n===1),q.score>=R.emberAt);
  assert.equal(s.daily.akin,3);
  assert.equal(s.energy,p.energy);
  const liste=(await act('akin.view')).result;
  assert.equal(liste.top.find(x=>x.me).score,q.score);
  assert.equal(liste.open,seed===1);
  out.push({...v,q,liste,son:JSON.stringify(store.dump()),kazanan:r.over});
}
console.log(JSON.stringify(out));
