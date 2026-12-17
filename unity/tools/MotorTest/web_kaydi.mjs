// Salt test verisi. Gerçek web motorunun dünyalarını ve ilk açılıştan sonraki referansı üretir.
import { readFileSync } from 'node:fs';
import { MemoryStore } from '../../../oyun-son/shared/memstore.js';
import { charOp } from '../../../oyun-son/shared/account.js';
import * as ESYA from '../../../oyun-son/shared/items.js';
import { newPlayer } from '../../../oyun-son/shared/state.js';
import { dispatch } from '../../../oyun-son/shared/world.js';
import { Battle } from '../../../oyun-son/shared/battle.js';
import { setupOf } from '../../../oyun-son/shared/modes.js';
import { rng } from '../../../oyun-son/shared/rng.js';

// İsteğe bağlı olarak önceki sürümde bu betiğin ürettiği iki sentetik zarfı kullan.
// Beklenen dünya ve iki açılış her zaman sınanan sürümde yeniden hesaplanır.
const dosya=process.env.KORANT_TEST_ESKI_ORNEK;
const onceki=dosya ? JSON.parse(readFileSync(dosya,'utf8')) : null;
let now=1800000000000;
Date.now=()=>now;
function ortam() {
  const z=rng((123^0x5bd1e995)>>>0);
  return {now,rand:rng(123),nonce:()=>Math.floor(z()*4294967296),acct:'local',kor:true,localRunes:true,bots:true,guard:false,dev:false};
}
async function hazirla(v) {
  const s=new MemoryStore();
  const hesap=(tip,arg={})=>charOp(s,'local',tip,arg,ortam());
  const yap=(id,eylem)=>dispatch(s,id,eylem,ortam());
  if(onceki) {
    const ornek=onceki[v-1];
    now=ornek.t;
    if(!Number.isSafeInteger(now) || JSON.parse(ornek.raw).v!==v) throw new Error('Eski test zarfı geçersiz');
    s.load(JSON.parse(ornek.raw).dump);
  } else {
    await ornekKur(s,hesap,yap,v);
  }
  const raw=onceki ? onceki[v-1].raw : JSON.stringify({v,dump:s.dump()}), t=now;
  const liste=await hesap('char.list');
  const aday=JSON.stringify(s.dump());
  const depolar=[];
  for(let i=0;i<2;i++) {
    now+=6000;
    await yap(1,{type:'ping'});
    depolar.push(JSON.stringify(s.dump()));
  }
  return {raw,t,tasli:typeof ESYA.parcalaBeklenen==='function',liste:JSON.stringify(liste),aday,depolar};
}
async function ornekKur(s,hesap,yap,v) {
  if(v===1) {
    const p=newPlayer({name:'Işıkhan',faction:'ocak',cls:'mage'},now);
    // Sürüm 5 kadrosu. Üyelik, eski ikinci kopya hakkı, çanta, nitelik ve öğretici.
    p.v=5;
    p.heroes={mage:p.heroes.h0};
    delete p.char;
    p.party={pve:['mage']};
    p.pay.copy=true;
    p.premiumUntil=now+86400000;
    p.heroes.mage.pts.int=4;
    delete p.heroes.mage.pts.mp;
    p.tut.sv=1;
    p.tut.s=2;
    await s.create('local',p);
  } else {
    for (const [name,race,cls,gender] of [['Elara','sancak','rogue','f'],['Korhan','ocak','priest','m'],['Gökçe','sancak','mage','f']]) {
      await hesap('char.create',{name,race,cls,gender});
      now+=60000;
    }
    await hesap('char.select',{id:'1'});
    await yap(1,{type:'ping'});
    now+=6000;
    await yap(1,{type:'tut.next',s:1});
    now+=6000;
    await yap(1,{type:'battle.start',stage:'1-1',tut:1});
    const b=(await s.byId(1)).state.battle, m=new Battle(setupOf(b));
    m.advance();
    now+=6000;
    await yap(1,{type:'battle.act',id:b.id,i:0,c:m.autoChoice()});
    await s.commit([{t:'put',coll:'news',id:'ornek00001',doc:{title:'Kayıt "A" · Şehir',body:'[Elentha] ve Kragmir\nBirlikte',at:now},ver:null}]);
  }
  now+=6000;
  // İki zarf da F01 öncesinden gelsin. v1'de ilk girişte tam 12 saat Bakım kalır.
  const eski=s.dump(), oyuncu=eski.players.find(x=>x.id===1).state;
  delete oyuncu.f01;
  oyuncu.toz=v===1?123:10;
  oyuncu.upkeep={t:2,until:now+6000+(v===1?43200000:0)};
  oyuncu.items[0].r=1;
  Object.assign(oyuncu.ach.c,{reforge:7,craft:41});
  Object.assign(oyuncu.ach.t,{reforge:2,craft:1});
  oyuncu.ach.title='reforge';
  s.load(eski);
}
process.stdout.write(JSON.stringify([await hazirla(1),await hazirla(2)]));
