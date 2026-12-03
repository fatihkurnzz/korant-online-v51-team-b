import assert from 'node:assert/strict';
import test from 'node:test';
import { KATKI, KOZ_MILLI_UNITS, KOZ_WHOLE_UNITS, kozBonusHam, kozCredit, kozPay } from '../../oyun-son/shared/katki.js';
import { HAFTASONU, oyuncu, savas, yukle } from './ortak.mjs';
import { creditFixed } from './b2_koz_sabit.mjs';

const M=await yukle('oyun-son');
const contribution=(d,extra={})=>({D:d,H:0,A:0,M:0,C:0,acts:20,eff:20,bHp:100000,...extra});

test('H1 sabit nokta ve eski kayıt taşması, prototip ile bire bir',()=>{
  for (const old of [undefined,'999',123,999,1001,Number.MAX_SAFE_INTEGER])
    for (const carry of [undefined,0,1,1023,2000])
      for (const pay of [0,1,5248,1024000,9292939,Number.MAX_SAFE_INTEGER]) {
        const p=kozCredit(old,carry,pay);
        const q=creditFixed(old,carry,pay);
        assert.deepEqual(p,{ember:q.ember,kozp:q.kozp,kozr:q.fraction});
      }
  assert.equal(KOZ_WHOLE_UNITS,1024000);
  assert.equal(KOZ_MILLI_UNITS,1024);
  assert.throws(()=>kozCredit(0,0,-1),RangeError);
});
test('H1 eşit katkı, pozitif taban ve azalan getiri',()=>{
  const eq1=kozPay(contribution(42000));
  const eq2=kozPay(contribution(32000,{H:10000}));
  assert.equal(eq1.payUnits,eq2.payUnits);
  assert.equal(kozPay(contribution(42000,{gear:'rare7',power:900000})).payUnits,eq1.payUnits);
  assert(kozPay(contribution(4000)).payUnits>0);
  assert.equal(kozPay(contribution(40000,{eff:1})).payUnits,0);
  assert.equal(kozPay(contribution(40000,{acts:2,eff:2})).payUnits,0);
  assert.equal(kozPay(contribution(0,{H:10000})).payUnits,0);
  let previous=Infinity;
  for(let i=0;i<10;i++){
    const x=KATKI.lo+i*.03;
    const marginal=kozBonusHam(x+.03)-kozBonusHam(x);
    assert(marginal>0 && marginal<previous);
    previous=marginal;
  }
});
test('gerçek baskında bölünmüş kayıt ve eski kz bulunmayan savaş',()=>{
  const phase=HAFTASONU;
  const p=oyuncu(M,'sur',65,'rare7',30081,'sancak');
  p.kozp=999; delete p.kozr;
  const saved=p.embers;
  const done=savas(M,p,{mode:'baskin'},phase,1751000001,{kontrolReplay:true});
  const units=kozPay(done.res.katki).payUnits;
  assert.equal(units,done.res.katki.payUnits);
  assert.equal((p.embers-saved)*KOZ_WHOLE_UNITS+p.kozp*KOZ_MILLI_UNITS+p.kozr,999*KOZ_MILLI_UNITS+units);
  assert.throws(()=>M.apply(p,{type:'battle.finish',id:done.b.id,actions:[]},{now:phase,rand:M.rng(3),dev:false}));
  const legacy=oyuncu(M,'sur',65,'rare7',30082,'sancak'), before=legacy.embers;
  legacy.kozp=45; legacy.kozr=33;
  const env={now:phase,rand:M.rng(1751000011),dev:false};
  const battle=M.apply(legacy,{type:'battle.start',mode:'baskin'},env).battle;
  delete battle.opts.kz;
  const played=M.autoPlay(M.setupOf(battle));
  const result=M.apply(legacy,{type:'battle.finish',id:battle.id,actions:played.actions},env);
  assert.equal(result.katki,undefined);
  assert.equal(legacy.embers-before,Number(played.summary.bossDamage>=.5));
  assert.deepEqual([legacy.kozp,legacy.kozr],[45,33]);
});
