// D-1 / S1 ölçüm aracı bütünlüğü (kanit_fable/b6/D1_S1_ON_KAYIT.md): ürün baskın kurulumunda öfke YOK (S1 uygulanmadı);
// ölçüm sarmalayıcısı (tools/kabul/d1/ofke_onyukle.mjs) yalnız süreç içinde enrageTurn ekler, savaş kaydı değeri taşır,
// sunucu tekrarı (battle.finish) aynı sonucu verir ve motorun öfke yolu çalışır; E=0 ürünle bayt eşittir.
//   node test/birim/d1_s1_olcum.mjs <oyun-son>
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { yukle, oyuncu, HAFTASONU } from '../pve/ortak.mjs';
import { ofkeUygula, ofkeGeriAl } from '../../tools/kabul/d1/ofke_onyukle.mjs';
import { kulUygula } from '../../tools/kabul/d1/kul_onyukle.mjs';

const kok = resolve(process.argv[2] || 'oyun-son');
const M = await yukle(kok);
// Bu dosya İLK denemenin ölçüm sarmalayıcısını (salt enrageTurn) sınar; ürünün seçili Kül Öfkesi (üçüncü deneme, BASKIN.ofke;
// test/birim/d1_s1_kul_ofke.mjs) bu süreçte kapatılır ki sarmalayıcının "kurulumda enrageTurn yok" varsayımı geçerli kalsın.
await kulUygula(kok, 'kapali');
let n = 0;
const tamam = async (ad, f) => { await f(); n++; console.log('GECTI', ad); };

function savas(L, gear, path, seed) {
  const p = oyuncu(M, path, L, gear, 4242, 'sancak');
  const b = M.apply(p, { type: 'battle.start', mode: 'baskin' }, { now: HAFTASONU, rand: M.rng(seed), dev: false }).battle;
  const s = M.setupOf(b), r = M.autoPlay(s);
  let ofke = 0;
  const rr = M.replay(s, r.actions, (_, ev) => { for (const e of ev) if (e.t === 'turn' && e.enrage) ofke = Math.max(ofke, e.enrage); });
  assert.ok(rr.ok);
  assert.deepEqual(rr.summary, r.summary);
  const res = M.apply(p, { type: 'battle.finish', id: b.id, actions: r.actions }, { now: HAFTASONU, rand: M.rng(seed + 1), dev: false });
  assert.equal(p.battle, null);
  return { s, sum: r.summary, ofke, katki: res.katki };
}

const DURUM = [[65, 'rare5', 'agu'], [30, 'standard4', 'sur'], [50, 'rare7', 'otaci']];
const once = [];
await tamam('Kül Öfkesi kapalıyken baskın kurulumunda öfke yok (enrageTurn 0); salt enrageTurn (ilk deneme) kaynakta yok', () => {
  for (const [L, g, path] of DURUM) {
    const x = savas(L, g, path, 777001 + L);
    assert.equal(x.s.enrageTurn, 0);
    assert.equal(x.ofke, 0);
    assert.equal(x.s.turnCap, M.BASKIN.turns);
    assert.equal(M.BASKIN.enrageTurn, undefined);
    assert.ok(x.katki && x.katki.payUnits >= 0);
    once.push(x);
  }
});

await tamam('E=0 sarmalayıcı ürünle bayt eşit (özet ve katkı)', async () => {
  await ofkeUygula(kok, 0);
  DURUM.forEach(([L, g, path], i) => {
    const x = savas(L, g, path, 777001 + L);
    assert.deepEqual(x.sum, once[i].sum);
    assert.deepEqual(x.katki, once[i].katki);
  });
  await assert.rejects(ofkeUygula(kok, 44)); // farklı değerle ikinci sarma reddedilir
  await ofkeGeriAl(kok);
});

await tamam('E=44: kayıt enrageTurn taşır, motor öfkesi çalışır, sunucu tekrarı tutarlı; baskın dışı mod etkilenmez', async () => {
  await ofkeUygula(kok, 44);
  const x = savas(65, 'rare5', 'agu', 777066);
  assert.equal(x.s.enrageTurn, 44);
  assert.ok(x.ofke > 0);
  assert.ok(x.katki && Number.isInteger(x.katki.payUnits));
  const p = oyuncu(M, 'sur', 30, 'standard4', 4243, 'ocak');
  const b = M.apply(p, { type: 'battle.start', mode: 'stage', stage: '1-1' }, { now: HAFTASONU, rand: M.rng(5), dev: false }).battle;
  assert.notEqual(M.setupOf(b).enrageTurn, 44);
  await ofkeGeriAl(kok);
  const y = savas(65, 'rare5', 'agu', 777066);
  assert.equal(y.s.enrageTurn, 0);
});

await tamam('geçersiz ENRAGE reddedilir', async () => {
  await assert.rejects(ofkeUygula(kok, 60));
  await assert.rejects(ofkeUygula(kok, -1));
  await assert.rejects(ofkeUygula(kok, 1.5));
});

console.log(`d1_s1_olcum: ${n} test GECTI`);
