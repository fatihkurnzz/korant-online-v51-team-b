// Yalnız başlangıç ekipmanı için sentetik karakterler. Savaş ve sandık belgeleri oyunda oluşur.
import { MemoryStore } from '../../../oyun-son/shared/memstore.js';
import { charOp } from '../../../oyun-son/shared/account.js';
import { dispatch } from '../../../oyun-son/shared/world.js';
import { botPlayer } from '../../../oyun-son/shared/bots.js';
import { rng } from '../../../oyun-son/shared/rng.js';

const now=1800000000000-300000;
async function kur(race,seed,ortak) {
  const store=new MemoryStore();
  let n=0;
  function ortam() {
    const rand=rng(++n), z=rng((n^0x5bd1e995)>>>0);
    return {now,rand,nonce:()=>Math.floor(z()*4294967296),kor:true,localRunes:true,guard:false,bots:true,acct:'local'};
  }
  const ornek=botPlayer(seed,65,1,race);
  const siniflar=ortak?['priest','warrior']:[ornek.heroes.h0.cls];
  for(const [i,cls] of siniflar.entries()) {
    await charOp(store,'local','char.create',{name:i?'Korhan':'Elara',race,cls},ortam());
    await dispatch(store,i+1,{type:'ping'},ortam());
  }
  const d=store.dump();
  for(const {state:p} of d.players) {
    if(!ortak) for(const k of ['heroes','items','lvl','nextItem']) p[k]=ornek[k];
    p.tut.end=now;
    p.lvl=65;
    p.akce=100000;
  }
  return d;
}
const out=[];
for(const [race,seed] of [['sancak',44],['ocak',47]])
  out.push({race,tek:await kur(race,seed,false),ortak:await kur(race,seed,true)});
process.stdout.write(JSON.stringify(out));
