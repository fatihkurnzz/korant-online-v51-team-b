import assert from 'node:assert/strict';
import test from 'node:test';
import { HAFTASONU, oyuncu, savas, yukle } from './ortak.mjs';
import { KATKI, kozPay } from '../../oyun-son/shared/katki.js';
import { UNITS_PER_EMBER, UNITS_PER_MILLI, creditFixed, scoreFixed } from './b2_koz_sabit.mjs';

const M = await yukle('oyun-son');
const bin = n => n * UNITS_PER_MILLI;
const summary = (ratio, extra={}) => ({ D:100000*ratio, H:0, A:0, M:0, C:0, bHp:100000, acts:30, eff:30, ...extra });
const shape = name => ({shape:name, onset:.15, width:.28, baseUnits:10, capUnits:bin(16)});

test('eski Köz bakiyesi ve seri kayıt dönüşleri tam korunur', () => {
  assert.deepEqual(creditFixed(999,undefined,0),{ember:0,kozp:999,fraction:0});
  assert.deepEqual(creditFixed('999',1023,1),{ember:1,kozp:0,fraction:0});
  assert.deepEqual(creditFixed(990,500,UNITS_PER_EMBER+bin(20)),{ember:2,kozp:10,fraction:500});
  assert.deepEqual(creditFixed(-1,-1,1),{ember:0,kozp:0,fraction:1});
  assert.throws(() => creditFixed(0,0,-1),RangeError);
  let residual={kozp:999,fraction:0}, earned=0;
  for (let i=0;i<4096;i++) {
    const p = creditFixed(residual.kozp,residual.fraction,10);
    earned+=p.ember;
    residual=JSON.parse(JSON.stringify(p));
  }
  assert.deepEqual({earned,kozp:residual.kozp,fraction:residual.fraction},{earned:1,kozp:39,fraction:0});
});

for (const name of ['exponential','rational']) {
  const curve=shape(name);
  test(`${name}: pozitif taban, azalan getiri ve rol eşitliği`, () => {
    const score = row => scoreFixed(row,kozPay,KATKI,curve);
    assert.equal(score(summary(.04)).units,10);
    assert.equal(score(summary(.8,{eff:1})).units,0);
    assert.equal(score(summary(.8,{acts:4,eff:4})).units,0);
    assert.equal(score(summary(0,{H:9000})).units,0);
    assert.equal(score(summary(.35)).units,score(summary(.25,{H:10000})).units);
    assert.equal(score(summary(.35)).units,score(summary(.35,{gear:'rare7',power:100000})).units);
    const pay=[.15,.20,.25,.30,.35,.40,.45,.50].map(p => score(summary(p)).units);
    const slopes=pay.slice(1).map((value,i) => value-pay[i]);
    assert(slopes.every((v,i) => v>0 && (i===0 || v<slopes[i-1])));
  });
}

test('gerçek baskın ve yeniden oynatma katkısı sabit nokta prototipinde kullanılır', () => {
  for (const path of ['sur','agu','otaci','alaz','nisanci','yaran','bozan','boran']) {
    for (const fac of ['sancak','ocak']) {
      const pay = {};
      for (const gear of ['rare5','rare7']) {
        let high=0;
        for (let k=0;k<8;k++) {
          const p=oyuncu(M,path,65,gear,12091+k,fac);
          const { res }=savas(M,p,{mode:'baskin'},HAFTASONU,1575220001+k,{kontrolReplay:true});
          const original=kozPay(res.katki);
          const fixed=scoreFixed(res.katki,kozPay,KATKI,shape('exponential'));
          assert.equal(res.katki.pay,original.pay);
          assert.equal(fixed.ok,original.ok);
          high+=fixed.units;
          const sample=creditFixed(999,1023,fixed.units);
          assert(0<=sample.kozp && sample.kozp<1000);
          assert.equal(sample.ember*UNITS_PER_EMBER+sample.kozp*UNITS_PER_MILLI+sample.fraction,
                       bin(999)+1023+fixed.units);
        }
        pay[gear]=high;
      }
      assert(pay.rare7>pay.rare5, `${path}/${fac}`);
    }
  }
});
