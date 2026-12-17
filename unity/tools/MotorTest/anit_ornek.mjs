// Anıt Savaşı. Salt geçici JavaScript dünyaları ve gerçek savaş komutları.
import {MemoryStore} from '../../../oyun-son/shared/memstore.js';
import {dispatch} from '../../../oyun-son/shared/world.js';
import {charOp} from '../../../oyun-son/shared/account.js';
import {Battle} from '../../../oyun-son/shared/battle.js';
import {setupOf} from '../../../oyun-son/shared/modes.js';
import {rng} from '../../../oyun-son/shared/rng.js';
import {factionBonus,withPct} from '../../../oyun-son/shared/content.js';
import {blessAkcePct} from '../../../oyun-son/shared/nufus.js';
import {ANIT,bracketOf} from '../../../oyun-son/shared/anit.js';
import assert from 'node:assert/strict';
const out=[];
for(const [race,cls] of [['sancak','warrior'],['ocak','mage']]) {
 // Elentha'da ayakta kalan anıtla zafer için ana kaynak ve V7 farklı tohumlar kullanıyor.
 const vakalar=[19,20,30,40,50,60,65].map(lvl=>[lvl,lvl*10]);
 if(race==='sancak') vakalar.push([65,652]);
 for(const [lvl,seed] of vakalar) {
  let now=1800000000000, n=seed,store=new MemoryStore();
  function env(){
   let rand=rng(++n),z=rng((n^0x5bd1e995)>>>0);
   return {now,rand,nonce:()=>Math.floor(z()*4294967296),kor:true,localRunes:true,bots:true,guard:false,acct:'local'};
  }
  async function act(type,extra={}){return dispatch(store,1,{type,...extra},env());}
  await charOp(store,'local','char.create',{name:'Elara',race,cls},env());
  await act('ping');
  let d=store.dump(),p=d.players[0].state;
  p.tut.end=now; p.lvl=lvl;
  store.load(d);
  let gir=()=>act('battle.start',{mode:'anit'});
  const sonHak=lvl===65;
  if(sonHak){p.daily.anit=ANIT.daily-1;store.load(d);}
  const v={race,lvl,now,n,ilk:JSON.stringify(store.dump()),adimlar:[]};
  out.push(v);
  if(lvl<ANIT.minLevel){await assert.rejects(gir(),x=>x.code==='locked');continue;}
  const b=(await gir()).state.battle, k=bracketOf(lvl);
  assert.equal(b.ref,k.min+'-'+k.max);
  let m=new Battle(setupOf(b)),r=m.advance(),i=0;
  const ekle=(c,nz)=> {
   const {mon,round,rounds,pts,dmg}=m.bdw;
   v.adimlar.push({c,nz,olay:JSON.stringify(r.events),mon,round,rounds,pts:{...pts},dmg:{...dmg}});
  };
  ekle();
  while(!r.over && i<200) {
   const [id,h]=m.autoChoice(),c=[id,h??0];now+=1500;
   const {result}=await act('battle.act',{id:b.id,i:i++,c});
   r=m.advance(c,result.nz);
   ekle(c,result.nz);
   if(i===1)store=new MemoryStore().load(store.dump());
  }
  assert(r.over);
  now+=6000;
  const bitir=()=>act('battle.finish',{id:b.id,actions:[]});
  const {result:q,state:s}=await bitir();
  const R=ANIT.reward[q.win?'win':'lose'];
  assert.equal(q.win,r.over==='A');
  assert.equal(q.akce,Math.round(withPct(lvl*R.akcePer,factionBonus(race).battleAkce+blessAkcePct(p))));
  assert.equal(s.akce,p.akce+q.akce);
  assert.equal(q.loot.find(z=>z.t==='san').n,R.san+q.anit.pts.A*ANIT.reward.perKill);
  assert.equal(s.daily.anit,sonHak?ANIT.daily:1);
  store=new MemoryStore().load(store.dump());
  await assert.rejects(bitir(),x=>x.code==='no-battle');
  if(sonHak)await assert.rejects(gir(),x=>x.code==='daily-limit');
  Object.assign(v,{q,ref:b.ref,son:JSON.stringify(store.dump())});
 }
}
console.log(JSON.stringify(out));
