// Kaldırılmış sistemler (10.12.2026): Çevrimdışı Sandık, İlk Alım Paketi, Çırak, eski otomatik Nöbet, eski Ustalık, reklam ödülleri.
// Sözleşme: eski istemciden gelen eylem güvenle reddedilir ve HİÇBİR kaynak (tecrübe, seviye, akçe, yakut, taş, toz, cevher, eşya) oluşmaz;
// eski kayıt (ofc / idle / farm / pay.starter alanlarıyla) yüklenir ve oynanır; meşru kazanılmış varlıklar ve geçmiş siparişin iadesi korunur.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const K = path.resolve(process.argv[2] || 'oyun-son'); const imp = f => import(pathToFileURL(path.join(K, f)));
const { MemoryStore } = await imp('shared/memstore.js'), { dispatch } = await imp('shared/world.js'), { charOp } = await imp('shared/account.js');
const PAY = await imp('shared/pay.js'), ST = await imp('shared/state.js');
const T0 = Date.UTC(2026, 11, 10, 9), SAAT = 3600000;
const env = (now, dev = false) => ({ now, rand: () => 0.37, dev, bots: false });
const st = new MemoryStore();
const { id } = await charOp(st, 'k', 'char.create', { name: 'Eskici', race: 'sancak', cls: 'warrior', gender: 'm' }, env(T0));
await dispatch(st, +id, { type: 'dev.level', lvl: 60 }, env(T0, true));
let n = 0;

// ---- eski kayıt: kaldırılmış sistemlerin alanlarıyla (dolu sandık, çırak birikimi, süren nöbet, reklam sayacı, alınmış İlk Alım silahı) ----
{ const r = await st.byId(+id), p = r.state;
  p.ofc = { at: T0 - 13 * SAAT }; p.idle = { at: T0 - 20 * SAAT }; p.farm = { zone: 'z1', at: T0 - 9 * SAAT, focus: 'xp' };
  p.daily = { ...(p.daily || {}), adSpin: 3 }; p.mastery = { pts: 7, lv: { hp: 3 } };
  await st.save(+id, p, r.ver); }
const oz = async () => { const p = (await st.byId(+id)).state;
  return { lvl: p.lvl, xp: p.xp, akce: p.akce, yakut: p.yakut, toz: p.toz, ore: p.ore, san: p.san, seals: p.seals, stones: JSON.stringify(p.stones), shards: JSON.stringify(p.shards), inv: p.items.length, energy: p.energy, ofc: JSON.stringify(p.ofc) }; };
const once = await oz();
assert.equal(once.lvl, 60); n++;

// 1) Çevrimdışı Sandık: 13 saat dolmuş eski sandık + Sv60 → ret, ödül yok; modül de yayında yok
assert.ok(!fs.existsSync(path.join(K, 'shared/sandik.js')), 'shared/sandik.js kaldırılmış olmalı'); n++;
const RET = [
  [{ type: 'ofc.claim' }, 'removed'],
  [{ type: 'idle.collect' }, 'removed'],
  [{ type: 'farm.plan', zone: 'z1' }, 'removed'], [{ type: 'farm.start', zone: 'z1', focus: 'xp' }, 'removed'], [{ type: 'farm.collect' }, 'removed'],
  [{ type: 'mastery.up', k: 'hp' }, 'removed'], [{ type: 'mastery.reset' }, 'removed'],
  [{ type: 'ad.claim', spot: 'energy' }, 'ads-off'], [{ type: 'ad.claim', spot: 'wheel' }, 'ads-off'], [{ type: 'ad.claim', spot: 'idle' }, 'ads-off'],
  [{ type: 'wheel.spin', k: 'ad' }, 'ads-off'],
  [{ type: 'series.watch', ep: 1 }, 'series-off'], // Mini Dizi videoları yokken ödül yolu kapalı
];
for (const [a, kod] of RET) {
  for (const now of [T0, T0 + 30 * SAAT]) { // ertesi gün de (sayaç sıfırlansa da) aynı
    await assert.rejects(() => dispatch(st, +id, a, env(now)), e => e.code === kod, `${a.type} → ${kod}`); n++; }
}
const sonra = await oz();
assert.deepEqual({ ...sonra, energy: 0 }, { ...once, energy: 0 }, 'reddedilen eski eylemler kaynak üretmemeli'); n++; // enerji zamanla dolar: karşılaştırma dışı
assert.equal(sonra.ofc, once.ofc, 'eski ofc alanı okunmaz/yazılmaz'); n++;

// yeni karakterde kaldırılmış sistemlerin kayıt alanı üretilmez
{ const { id: y } = await charOp(st, 'k2', 'char.create', { name: 'Yenice', race: 'ocak', cls: 'mage', gender: 'f' }, env(T0));
  await assert.rejects(() => dispatch(st, +y, { type: 'ofc.claim' }, env(T0 + 13 * SAAT)), e => e.code === 'removed'); n++;
  const p = (await st.byId(+y)).state;
  assert.equal(p.ofc, undefined, 'yeni kayıtta ofc alanı üretilmemeli'); n++;
  assert.equal(p.pay?.starter, undefined); n++; }

// eski kayıt oynanabilir: kalan sistemler çalışır (çevrimiçi ödül görünümü ve geçerli bir eylem)
{ const r = await dispatch(st, +id, { type: 'dev.energy' }, env(T0, true)); assert.equal(r.state.energy, 120); n++;
}

// 2) İlk Alım Paketi: dört ürün de satıştan kalktı; katalogda görünmez, yeni sipariş reddedilir
const starters = PAY.PRODUCTS.filter(P => P.kind === 'starter');
assert.equal(starters.length, 4, 'geçmiş siparişler için katalog kaydı durur'); n++;
{ const p = (await st.byId(+id)).state;
  for (const P of starters) {
    assert.equal(P.retired, true); n++;
    assert.throws(() => PAY.checkOrder(p, P, T0), e => e.code === 'retired', P.sku); n++; }
  assert.equal(PAY.newPay().starter, undefined, 'yeni ödeme kaydında starter alanı yok'); n++;
  const view = await PAY.PAY_WORLD['pay.view']({ now: T0, pay: { providers: [{ id: 'test', kind: 'test' }] } }, p);
  assert.ok(Array.isArray(view.products) && view.products.length > 0); n++;
  assert.ok(!view.products.some(x => x.kind === 'starter' || /^starter_/.test(x.sku) || x.weapon), 'pay.view İlk Alım ürünü sunmamalı'); n++;
  assert.ok(!('starter' in view), 'pay.view starter alanı vermemeli'); n++;
  // Yakut paketlerinin ilk alım bonusu KORUNUR
  const Y = PAY.PRODUCTS.find(P => P.kind === 'yakut'); const q = PAY.quote(p, Y);
  assert.ok(q.bonus > 0 && q.total === Y.yakut + q.bonus, 'Yakut ilk alım bonusu durmalı'); n++;
  PAY.checkOrder(p, Y, T0); n++; // geçerli ürün reddedilmez
}
// geçmişte alınmış İlk Alım silahı: eşya oyuncuda kalır; iade edilirse tam geri alınır (muhasebe korunur)
{ const r = await st.byId(+id), p = r.state, P = starters[0];
  const yak = p.yakut, adet = p.items.length;
  const grant = PAY.applyPurchase(p, P, T0); // kaldırılmadan önce açılmış siparişin kesinleşmesi
  assert.equal(p.items.length, adet + 1); assert.equal(p.pay.starter, P.weapon); n += 2;
  assert.throws(() => PAY.checkOrder(p, P, T0), e => e.code === 'retired'); n++;
  const ESYA = p.items.find(i => i.id === grant.item); assert.ok(ESYA && String(ESYA.b).startsWith('s:'), 'silah tabanı çözülür'); n++;
  const { itemBase } = await imp('shared/items.js'); assert.ok(itemBase(ESYA.b)?.name, 'geçmiş silahın adı çözülür'); n++;
  PAY.applyRefund(p, P, grant, T0);
  assert.equal(p.items.length, adet); assert.equal(p.pay.starter, undefined); assert.equal(p.yakut, yak); n += 3;
}
// eski sürüm kaydı göçten geçer (kaldırılmış alanlar yüklemeyi bozmaz)
{ const p = (await st.byId(+id)).state; p.ofc = { at: 1 }; p.farm = { zone: 'z9', at: 1 }; p.pay.starter = 'sword'; ST.upgradeState(p, T0); assert.equal(p.lvl, 60); assert.equal(p.pay.starter, 'sword', 'geçmiş alım kaydı göçte silinmez'); n += 2; }

console.log(JSON.stringify({ status: 'PASS', checks: n }));
