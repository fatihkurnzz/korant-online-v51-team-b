// Örs (anvil.upgrade) beklenen maliyet tablosu + gerçek dispatch Monte Carlo doğrulaması ve kural değişmezleri.
// Analitik: +k → +k+1 adımının beklenen bedeli T_k = (a_k + düşme_k · T_{k−1}) / başarı_k  (a_k: deneme ücreti + taş; düşme yalnız k > SAFE_PLUS).
// Monte Carlo: aynı eşya gerçek game.js 'anvil.upgrade' ile (tohumlu zar, sunucu saati sisli olmayan an) +1'den hedefe basılır.
//   node --experimental-default-type=module test/pve/ors_maliyet.mjs <oyun-son> [N=400] > ors.json
import assert from 'node:assert/strict'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const root = resolve(process.argv[2] || 'oyun-son'), N = +(process.argv[3] || 400);
const M = Object.assign({}, ...await Promise.all(['state', 'game', 'items', 'content', 'rng', 'realm', 'guard'].map(n => import(pathToFileURL(resolve(root, 'shared', n + '.js'))))));
const { upOdds, upFee, UP_STONES, STONES, SAFE_PLUS, MAX_PLUS, minPlus } = M;
let now = Date.parse('2026-12-01T12:00:00+03:00'); while (M.fogNow(now)) now += 3600000; // sisli olmayan an (sis şansı artırır)
function tablo(b, g, { ember = false, charmFrom = 99 } = {}) {
  const it0 = { b, g, p: 0 }, sa = STONES[g].akce, T = [], C = [];
  let cum = { akce: 0, stones: 0, attempts: 0, akceEq: 0, embers: 0, charms: 0 };
  for (let k = minPlus(b); k < MAX_PLUS; k++) {
    const charm = k >= charmFrom && k > SAFE_PLUS, emb = ember && M.UP_CHANCE[k] < 1;
    const o = upOdds({ ...it0, p: k }, { ember: emb, charm }), fee = upFee({ ...it0, p: k }), st = UP_STONES[k];
    const prev = T[k - 1] || { akce: 0, stones: 0, attempts: 0, akceEq: 0, embers: 0, charms: 0 };
    const t = {};
    for (const [key, a] of [['akce', fee], ['stones', st], ['attempts', 1], ['akceEq', fee + st * sa], ['embers', emb ? 1 : 0], ['charms', charm ? 1 : 0]]) t[key] = (a + o.drop * prev[key]) / o.ok;
    T[k] = t; for (const key in cum) cum[key] += t[key];
    C.push({ to: k + 1, ok: +o.ok.toFixed(3), dusme: +o.drop.toFixed(3), adim: Object.fromEntries(Object.entries(t).map(([a, v]) => [a, +v.toFixed(2)])), toplam: Object.fromEntries(Object.entries(cum).map(([a, v]) => [a, +v.toFixed(2)])) });
  }
  return C;
}
const ornek = [['w:sword:0', 0, 'Standart kılıç, kademe 0'], ['w:sword:3', 1, 'Nadir kılıç, kademe 3'], ['w:sword:6', 1, 'Nadir kılıç, kademe 6'], ['u:chitin_w_chest', 2, 'Eşsiz zırh, kademe 7 (u:chitin_w_chest)']];
const out = { now, safePlus: SAFE_PLUS, maxPlus: MAX_PLUS, tablolar: [], mc: [], degismez: 0 };
for (const [b, g, ad] of ornek) {
  if (!M.itemBase(b)) continue;
  out.tablolar.push({ ad, b, g, duz: tablo(b, g), koz: tablo(b, g, { ember: true }), muska6: tablo(b, g, { charmFrom: 6 }), guardUpgradeCost: Object.fromEntries([5, 7, 10].map(p => [p, M.upgradeCost({ b, g, p })])) });
}
// Monte Carlo (gerçek dispatch) + değişmezler: +5'e kadar başarısızlık eşyayı düşürmez; +6 ve üstü başarısızlık TAM BİR artı düşürür,
// +5'in altına inmez; eşya yok olmaz; MAX_PLUS'ta 'max-plus' reddi; taş/akçe tam kural kadar düşer.
for (const [b, g, hedef] of [['w:sword:3', 1, 7], ['w:sword:0', 0, 10]]) {
  const sa = STONES[g].akce; let akce = 0, stones = 0, attempts = 0;
  for (let n = 0; n < N; n++) {
    const p = M.newPlayer({ name: 'Ors Test', faction: 'sancak', cls: 'warrior' }, now); p.lvl = 65;
    const it = { id: p.nextItem++, b, g, p: minPlus(b) }; p.items.push(it);
    p.stones = [1e6, 1e6, 1e6]; p.akce = 1e12; const env = { now, rand: M.rng(900000 + n * 7919 + g), dev: false };
    while (it.p < hedef) {
      const from = it.p, s0 = p.stones[g], a0 = p.akce, r = M.apply(p, { type: 'anvil.upgrade', id: it.id }, env);
      attempts++; akce += a0 - p.akce; stones += s0 - p.stones[g];
      assert.equal(s0 - p.stones[g], UP_STONES[from]); assert.equal(a0 - p.akce, upFee({ b, g, p: from }, p));
      if (r.ok) assert.equal(it.p, from + 1);
      else if (from <= SAFE_PLUS) { assert.equal(it.p, from); assert.equal(r.out, 'fail'); }
      else { assert.equal(it.p, from - 1); assert.ok(it.p >= SAFE_PLUS); assert.equal(r.out, 'drop'); }
      assert.ok(p.items.includes(it)); out.degismez += 4;
    }
    if (hedef === MAX_PLUS && n < 3) { assert.throws(() => M.apply(p, { type: 'anvil.upgrade', id: it.id }, env), e => e.code === 'max-plus'); out.degismez++; }
  }
  const T = tablo(b, g), e = T.find(x => x.to === hedef).toplam;
  const mc = { b, g, hedef, N, deneme: +(attempts / N).toFixed(2), akce: Math.round(akce / N), tas: +(stones / N).toFixed(2), analitik: e };
  // analitik ile Monte Carlo ±%10 (N=400'de beklenen sapma çok daha küçük; kaba ama kural hatasını yakalar)
  assert.ok(Math.abs(mc.deneme / e.attempts - 1) < 0.1, JSON.stringify(mc)); assert.ok(Math.abs(mc.akce / e.akce - 1) < 0.1, JSON.stringify(mc));
  out.mc.push(mc);
}
console.log(JSON.stringify(out, null, 1));
