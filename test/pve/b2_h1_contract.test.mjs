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
test('H1 eşit katkı ve geçerli katılımın pozitif tabanı',()=>{
  const eq1=kozPay(contribution(42000));
  const eq2=kozPay(contribution(32000,{H:10000}));
  assert.equal(eq1.payUnits,eq2.payUnits);
  assert.equal(kozPay(contribution(42000,{gear:'rare7',power:900000})).payUnits,eq1.payUnits);
  const boundary=KATKI.minSc*100000;
  const base=kozPay(contribution(boundary,{acts:5,eff:3}));
  assert(base.ok && base.payUnits>0);
  assert.equal(base.bonus,0);
  assert.equal(kozPay(contribution(boundary-1)).payUnits,0);
  assert.equal(kozPay(contribution(boundary,{acts:5,eff:2})).payUnits,0);
  assert.equal(kozPay(contribution(40000,{eff:1})).payUnits,0);
  assert.equal(kozPay(contribution(40000,{acts:2,eff:2})).payUnits,0);
  assert.equal(kozPay(contribution(0,{H:10000})).payUnits,0);
});

function assertFormerThreshold(bonus) {
  const left=bonus(.32)-bonus(.31);
  const right=bonus(.33)-bonus(.32);
  assert(right<=left+1e-12,'0,32 eşiğinde marjinal artış');
}

test('H1 eski eşik negatif kontrolü',()=>{
  const legacy=sc=>60223/KOZ_MILLI_UNITS * -Math.expm1(-Math.max(0,sc-.32)/2.5);
  assert.throws(()=>assertFormerThreshold(legacy),/0,32 eşiğinde marjinal artış/);
  assert.deepEqual([.31,.32,.33].map(sc=>5248+Math.round(legacy(sc)*KOZ_MILLI_UNITS)),[5248,5248,5488]);
});

test('H1 yuvarlamasız getiri tüm geçerli aralıkta içbükey',()=>{
  assertFormerThreshold(kozBonusHam);
  for (const step of [1,10,100,1000]) {
    let previous=Infinity;
    const start=Math.round(KATKI.minSc*100000);
    // Bir boss canı + ortak destek tavanı. Formül bunun üzerinde de aynı şekilde işler.
    const end=Math.round((1+KATKI.cap.sup)*100000);
    for(let i=start;i+step<=end;i+=step){
      const marginal=kozBonusHam((i+step)/100000)-kozBonusHam(i/100000);
      assert(marginal>0 && marginal<=previous+1e-12,`puan ${i/100000}, adım ${step/100000}`);
      previous=marginal;
    }
  }
});

test('H1 sabit nokta monotonluğu, eşik geçişi ve yarım alt birim hata sınırı',()=>{
  const rounded=sc=>kozPay(contribution(Math.round(sc*100000))).payUnits;
  assertFormerThreshold(rounded);
  let previous=0;
  for(let i=Math.round(KATKI.minSc*100000);i<=Math.round((1+KATKI.cap.sup)*100000);i++){
    const sc=i/100000;
    const units=rounded(sc);
    const exact=(KATKI.base+kozBonusHam(sc))*KOZ_MILLI_UNITS;
    assert(Number.isSafeInteger(units) && units>=previous);
    assert(Math.abs(exact-units)<=.5+1e-9);
    previous=units;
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
