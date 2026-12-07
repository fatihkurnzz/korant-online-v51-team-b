// B2 ekonomi korumaları — hedefli birim testi (devir §5.2; B2 tur 2 C işi). Ürün kodunu değiştirmez; gerçek dispatch (game.apply).
//   node test/birim/b2_ekonomi_koruma.mjs [oyun-son]
// 1) Dünya Baskını çift ödeme: aynı savaş ikinci kez kapatılamaz, Köz birikimi (kozp/kozr/embers) yalnız bir kez artar.
// 2) Günlük gerçek hak 3: 4. baskın başlangıcı reddedilir, hak/birikim değişmez.
// 3) AFK/eksik katılım: hamlesiz (boş eylem dizisi) kapanış reddedilir, Köz yazılmaz.
// 4) Örs: Közsüz (ember=false) yükseltme mümkün ve Köz harcamaz; +5 ve altında başarısızlık zararsız; +6 ve üstü Muskasız
//    başarısızlık TAM BİR kademe düşürür; Muska (charm=true) +6 ve üstü başarısızlıkta düşüşü önler ve 1 Muska harcar;
//    ≤ +5'te Muska boşa harcanmaz (charm-useless).
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { yukle, oyuncu, HAFTASONU } from '../pve/ortak.mjs';

const kok = resolve(process.argv[2] || 'oyun-son');
const M = await yukle(kok);
let n = 0;
const tamam = (ad, f) => { f(); n++; console.log('GECTI', ad); };
const env = s => ({ now: HAFTASONU, rand: M.rng(s >>> 0), dev: false });
const kozDurum = p => ({ kozp: p.kozp, kozr: p.kozr, embers: p.embers });

function baskin(p, s) {
  const b = M.apply(p, { type: 'battle.start', mode: 'baskin' }, env(s)).battle;
  const r = M.autoPlay(M.setupOf(b));
  return { b, r };
}

tamam('baskın: aynı savaş ikinci kez kapatılamaz; Köz birikimi bir kez yazılır', () => {
  const p = oyuncu(M, 'sur', 65, 'rare7', 41, 'sancak');
  const once = kozDurum(p);
  const { b, r } = baskin(p, 7001);
  const res = M.apply(p, { type: 'battle.finish', id: b.id, actions: r.actions }, env(7002));
  assert.ok(res.katki && res.katki.ok, 'geçerli katkı');
  assert.ok(res.katki.payUnits > 0);
  const sonra = kozDurum(p);
  assert.notDeepEqual(sonra, once, 'ilk kapanış birikimi değiştirir');
  assert.throws(() => M.apply(p, { type: 'battle.finish', id: b.id, actions: r.actions }, env(7003)), e => e.code === 'no-battle');
  assert.deepEqual(kozDurum(p), sonra, 'ikinci kapanış birikimi değiştirmez');
});

tamam('baskın: günlük 3 gerçek hak; 4. başlangıç reddedilir ve birikim değişmez', () => {
  const p = oyuncu(M, 'yaran', 65, 'rare5', 42, 'ocak');
  for (let i = 0; i < 3; i++) {
    const { b, r } = baskin(p, 7100 + i);
    M.apply(p, { type: 'battle.finish', id: b.id, actions: r.actions }, env(7200 + i));
  }
  const once = kozDurum(p);
  assert.throws(() => M.apply(p, { type: 'battle.start', mode: 'baskin' }, env(7300)), e => e.code === 'daily-limit');
  assert.equal(p.battle ?? null, null, 'açık savaş kalmaz');
  assert.deepEqual(kozDurum(p), once);
});

tamam('baskın: hamlesiz kapanış reddedilir, Köz yazılmaz (AFK/eksik katılım)', () => {
  const p = oyuncu(M, 'agu', 65, 'rare5', 43, 'sancak');
  const once = kozDurum(p);
  const { b } = baskin(p, 7400);
  assert.throws(() => M.apply(p, { type: 'battle.finish', id: b.id, actions: [] }, env(7401)), e => e.code === 'battle-rejected');
  assert.deepEqual(kozDurum(p), once);
});

tamam('Örs: Közsüz yükseltme, +5 güvenli, +6↑ Muskasız tek kademe düşüş, Muska düşüşü önler, ≤+5 Muska boşa harcanmaz', () => {
  const p = oyuncu(M, 'sur', 65, 'rare5', 9105, 'sancak');
  M.tick(p, HAFTASONU);
  const it = p.items.find(x => x.id === p.heroes.h0.eq.wr);
  assert.ok(it && it.p === 5);
  p.akce = 50_000_000; p.stones = [999, 999, 999]; p.embers = 0; p.charms = 3;
  const up = (o, rnd) => M.apply(p, { type: 'anvil.upgrade', id: it.id, ...o }, { now: HAFTASONU, rand: () => rnd });
  // ≤ +5'te Muska boşa harcanmaz
  assert.throws(() => up({ charm: true }, 0.999999), e => e.code === 'charm-useless');
  assert.equal(p.charms, 3);
  // +5'te Közsüz başarısızlık zararsız
  let r = up({ ember: false }, 0.999999);
  assert.equal(r.out, 'fail'); assert.equal(it.p, M.SAFE_PLUS); assert.equal(p.embers, 0);
  // Közsüz başarı: +6, Köz harcanmaz
  r = up({ ember: false }, 0);
  assert.equal(r.out, 'ok'); assert.equal(it.p, 6); assert.equal(p.embers, 0);
  // +6'da Muskalı başarısızlık: düşüş yok, 1 Muska
  r = up({ charm: true, ember: false }, 0.999999);
  assert.notEqual(r.out, 'drop'); assert.equal(it.p, 6); assert.equal(p.charms, 2);
  // +8'de Muskasız başarısızlık: tam bir kademe (+7), daha fazla değil
  it.p = 8;
  r = up({ charm: false, ember: false }, 0.999999);
  assert.equal(r.out, 'drop'); assert.equal(it.p, 7); assert.equal(p.charms, 2);
  // +6'da Muskasız başarısızlık: +5'e iner, +5 altına inmez
  it.p = 6;
  r = up({ charm: false, ember: false }, 0.999999);
  assert.equal(r.out, 'drop'); assert.equal(it.p, M.SAFE_PLUS);
});

console.log(`b2_ekonomi_koruma: ${n} test GECTI`);
