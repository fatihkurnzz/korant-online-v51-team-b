import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyPurchase, PRODUCTS } from '../../oyun-son/shared/pay.js';
import { premTier } from '../../oyun-son/shared/state.js';
import { fixtureItems } from '../denge/kabul_altyapi.mjs';
import { botOf, HAFTASONU, PATHS8, savas, yukle } from './ortak.mjs';

const M=await yukle(process.argv[2]||'oyun-son');
const plans=JSON.parse(readFileSync(new URL('../denge/evidence/fixtures_default.json',import.meta.url))).plans;
const n=Number(process.env.H1_EQUAL_N??8);
assert(Number.isInteger(n)&&n>0);
for (const L of [30,50,65]) {
  for (const stratum of ['standard4','rare7']) {
    const group=plans.filter(row=>row.L===L&&row.stratum===stratum);
    assert.equal(group.length,8);
    for (const row of group) for (const key of ['a','s','dust'])
      assert(Math.abs(row.c[key]-group[0].c[key])<1e-7);
    for (const row of group) for(let tier=0;tier<4;tier++) {
      for (const faction of ['sancak','ocak']) for(let k=0;k<n;k++){
        const p=botOf(M,row.path,L,1,faction,465000+k);
        assert(!p.bot);
        const h=p.heroes.h0;
        h.eq={};p.items=[];
        const arr=fixtureItems(p,row.items,L,1853000001+k,M.subCount);
        p.items=arr.map(x=>x.it);
        const rq={};
        for(const {it} of arr)
          for(const [key,v] of Object.entries(M.rqOf(it)||{})) rq[key]=Math.max(rq[key]||0,v);
        const equip=({slot,it})=>M.apply(p,{type:'item.equip',slot,id:it.id},{now:HAFTASONU});
        for(const slot of arr.filter(x=>!M.rqOf(x.it))) equip(slot);
        const stats=M.statTotals(p,'h0');
        for(const [key,v] of Object.entries(rq)) {
          let missing=Math.max(0,v-(stats[key]||0));
          for(const donor of Object.keys(h.pts)){
            if(donor===key) continue;
            const move=Math.min(missing,h.pts[donor]||0,Math.max(0,(stats[donor]||0)-(rq[donor]||0)));
            if(!move) continue;
            h.pts[donor]-=move; h.pts[key]=(h.pts[key]||0)+move;
            stats[donor]-=move; stats[key]=(stats[key]||0)+move;
            missing-=move;
          }
          assert.equal(missing,0);
        }
        for(const slot of arr.filter(x=>M.rqOf(x.it))) equip(slot);
        assert.equal(Object.keys(h.eq).length,arr.length);
        p.energy=100;
        p.pots={hp:2,mp:2};
        if(tier===1) {
          p.yakut=500;
          M.apply(p,{type:'premium.buy',tier},{now:HAFTASONU});
        } else if(tier===2||tier===3) {
          applyPurchase(p,PRODUCTS.find(x=>x.sku===`prem${tier}`),HAFTASONU);
        }
        assert.equal(premTier(p,HAFTASONU),tier);
        const seed=(1855000001+Math.imul(L*131072+k*2+Number(faction==='ocak')*2048,0x9e3779b1))>>>0;
        const r=savas(M,p,{mode:'baskin'},HAFTASONU,seed,{kontrolReplay:k===0});
        const {D,H,A,M: mitigation,C,acts,eff,bHp,payUnits,ok}=r.res.katki;
        console.log(JSON.stringify({level:L,stratum,path:row.path,tier,faction,k,seed,cost:row.c,
          contribution:{D,H,A,M:mitigation,C,acts,eff,bHp},payUnits,valid:ok}));
      }
    }
  }
}
