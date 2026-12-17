// İki yerel karakter, aynı hafta sonu. Geçici havuz ilk barajın bir puan altından başlar.
import { MemoryStore } from '../../../oyun-son/shared/memstore.js';
import { charOp } from '../../../oyun-son/shared/account.js';
import { dispatch } from '../../../oyun-son/shared/world.js';
import { botPlayer } from '../../../oyun-son/shared/bots.js';
import { rng } from '../../../oyun-son/shared/rng.js';
import { Battle } from '../../../oyun-son/shared/battle.js';
import { setupOf } from '../../../oyun-son/shared/modes.js';
import { BASKIN,raidWindow,newRaid,addHit,giftsUpTo } from '../../../oyun-son/shared/baskin.js';
import assert from 'node:assert/strict';

let now=Date.UTC(2027,0,15,21),n=37,store=new MemoryStore();
const W=raidWindow(now);
assert.equal(now,W.start);
function env() {
  const rand=rng(++n), z=rng((n^0x5bd1e995)>>>0);
  return {now,rand,nonce:()=>Math.floor(z()*4294967296),kor:true,localRunes:true,guard:false,bots:true,acct:'local'};
}
for(const [pid,name,race] of [[1,'Elara','sancak'],[2,'Korhan','ocak']]) {
  const ornek=botPlayer(pid,65,1,race);
  await charOp(store,'local','char.create',{name,race,cls:ornek.heroes.h0.cls},env());
  await dispatch(store,pid,{type:'ping'},env());
  const d=store.dump(),p=d.players[pid-1].state;
  for(const k of ['heroes','items','lvl','nextItem']) p[k]=ornek[k];
  p.tut.end=now;
  p.lvl=65;
  p.kozp=999;
  p.kozr=1023;
  p.daily.baskin=BASKIN.tries-1;
  store.load(d);
}
const doc=newRaid(W.week,2);
addHit(doc,'bot:0','Örnek','ocak',doc.target*BASKIN.bars[0]/100-1);
assert(await store.commit([{t:'put',coll:'baskin',id:String(W.week),doc,ver:null}]));
const v={ilk:JSON.stringify(store.dump()),W,adim:[]};
async function yap(pid,type,ek={},ret=null) {
  const komut={type,...ek}, ortam=env(), a={pid,now,n,komut,ret};
  v.adim.push(a);
  if(ret) {
    await assert.rejects(dispatch(store,pid,komut,ortam),x=>x.code===ret);
    return;
  }
  const {result,state}=await dispatch(store,pid,komut,ortam);
  if(type==='battle.act') a.nz=result.nz;
  else if(type!=='ping' && type!=='battle.start') a.sonuc=result;
  return {result,state};
}
for(const pid of [1,2]) {
  await yap(pid,'baskin.view');
  const {state:{battle:b}}=await yap(pid,'battle.start',{mode:'baskin'});
  const m=new Battle(setupOf(b));
  let r=m.advance(),i=0;
  while(!r.over && i<80) {
    now+=1500;
    const [id,h]=m.autoChoice(),c=[id,h??0];
    const {result:{nz}}=await yap(pid,'battle.act',{id:b.id,i:i++,c});
    r=m.advance(c,nz);
    if(i===1) store=new MemoryStore().load(store.dump());
  }
  assert(r.over);
  now+=6000;
  const bitir={id:b.id,actions:[]};
  const {result:q,state:s}=await yap(pid,'battle.finish',bitir);
  assert(q.raid.d>0 && q.raid.total>=q.raid.d && q.raid.tier>=1);
  assert(q.katki && q.win && s.daily.baskin===BASKIN.tries);
  assert.equal(s.kozp,q.katki.kozp);
  assert.equal(s.kozr,q.katki.kozr);
  assert.equal(q.loot.find(x=>x.t==='san').n,15);
  await yap(pid,'battle.finish',bitir,'no-battle');
  await yap(pid,'battle.start',{mode:'baskin'},'daily-limit');
}
for(const pid of [1,2]) {
  const {result:d}=await yap(pid,'baskin.view');
  assert(d.me.hits===1 && d.dmg.sancak>0 && d.dmg.ocak>0);
}
now=W.start+86400000;
assert.equal((await yap(1,'baskin.view')).result.used,0);
now=W.end;
await yap(1,'ping');
store=new MemoryStore().load(store.dump());
await yap(2,'ping');
for(const pid of [1,2]) {
  const {result:d}=await yap(pid,'baskin.view');
  assert(!d.open && !d.me);
  await yap(pid,'battle.start',{mode:'baskin'},'closed');
  const mektup=async()=> (await yap(pid,'mail.list')).result.mail.filter(x=>x.text.startsWith('Dünya Baskını'));
  const m=await mektup();
  assert.equal(m.length,1);
  assert.deepEqual(m[0].give,giftsUpTo(BASKIN.bars.length));
  await yap(pid,'mail.claim',{id:m[0].id});
  await yap(pid,'mail.claim',{id:m[0].id},'no-mail');
  await yap(pid,'ping');
  assert.equal((await mektup()).length,0);
}
v.son=JSON.stringify(store.dump());
console.log(JSON.stringify(v));
