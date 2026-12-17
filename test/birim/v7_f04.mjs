// V7 F04 K-04 (N3-EKO-01, NEON:EKO-04) ve GK3-05 Kule taş kademesi denetimi.
//   node test/birim/v7_f04.mjs [oyun-son]
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son');
const al = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [I, Gd, S, MS, W, R, K, A] = await Promise.all(['items', 'guard', 'state', 'memstore', 'world', 'rng', 'kule', 'avci'].map(al));
let n = 0; const tamam = async (ad, f) => { await f(); n++; console.log('GECTI', ad); };
const now = Date.parse('2026-12-17T12:00:00+03:00');

await tamam('K-04: Pazar botu yalnız geçerli artılı eşya ve sonlu fiyatla ilan verir (12 tohum × 24 ilan)', async () => {
  let say = 0;
  for (let t = 0; t < 12; t++) {
    const store = new MS.MemoryStore(); const p = S.newPlayer({ name: 'Pazar Bakan', faction: 'ocak', cls: 'warrior' }, now - 9 * 864e5); p.lvl = 20 + 4 * t; if (p.tut) p.tut.end = 'skip';
    const { id } = await store.create('t' + t, p);
    const r = await W.dispatch(store, id, { type: 'market.list' }, { now, rand: R.rng(900 + t), dev: false, bots: true });
    const L = (await store.query('market', {})).filter(x => x.doc.seller === 'bot');
    assert.ok(L.length > 0, 'bot ilanı yok');
    for (const x of L) { const it = x.doc.item; say++;
      assert.ok(I.itemBase(it.b), it.b); assert.ok(it.p <= I.maxPlusOf(it) && it.p >= I.minPlus(it.b), `${it.b}+${it.p}`);
      assert.ok(Number.isInteger(x.doc.price) && x.doc.price >= 1, `${it.b} fiyat ${x.doc.price}`); assert.ok(Gd.inBand(it, x.doc.price), `${it.b} bant dışı`); }
    void r;
  }
  assert.ok(say >= 200);
});
await tamam('K-04: her taban, derece ve geçerli artıda ilan tavanı adil değerin altında değil ve sonlu', () => {
  for (const b of I.allBases()) for (const g of [0, 1]) { const mp = I.maxPlusOf({ b }); for (let p = I.minPlus(b); p <= mp; p++) {
    const it = { b, g: I.gradeOf(b, g), p }, B = Gd.priceBounds(it), v = Gd.fairValue(it);
    assert.ok([B.min, B.max, v].every(Number.isFinite), `${b}+${p}`); assert.ok(B.max >= Math.ceil(v) || B.max >= B.min && B.max >= v, `${b}+${p} tavan ${B.max} < adil ${v}`); } }
});
await tamam('GK3-05: Kule taş ödülü akçe değeri katla aynı; 50. kattan İnce, 100. kattan Usta taş', () => {
  const deger = rows => rows.filter(d => d.t === 'stone').reduce((a, d) => a + d.n * I.STONES[d.g].akce, 0);
  for (let f = 1; f <= 200; f++) { const eski = (K.KULE.stone[0] + Math.floor(f / K.KULE.stone[1])) * I.STONES[0].akce; assert.equal(deger(K.kuleRewards(f)), eski, 'kat ' + f); }
  assert.ok(K.kuleRewards(50).some(d => d.t === 'stone' && d.g === 1)); assert.ok(K.kuleRewards(150).some(d => d.t === 'stone' && d.g === 2));
  assert.ok(!K.kuleRewards(49).some(d => d.t === 'stone' && d.g > 0));
});
await tamam('GK3-05: Avcı derin rota birimlerinin zırh delmesi kayıtta 0,50 tavanını aşmaz', () => {
  for (const s of [1, 2, 3]) for (const w of A.avciPlan(60, [0, 0, 1], s)) for (const u of w) assert.ok(!(u.pen > I.COEF.penCap), `pen ${u.pen}`);
});
await tamam('GK3-05: Derin Av Rotası eksiksiz bitince +1 Usta taşı; kısmi temizlik ve standart rota aynı', async () => {
  const [MO, RU, RN] = await Promise.all(['modes', 'rules', 'rng'].map(al));
  const say = (route, cleared) => { const p = S.newPlayer({ name: 'Test Kahraman', faction: 'sancak', cls: 'warrior' }, 0), b = { mode: 'well', opts: { avci: { v: A.AVCI_VERSION, route, seed: 1, lvl: 30 } } };
    const s0 = [...p.stones]; MO.MODES.well.settle(p, b, { winner: cleared >= 10 ? 'A' : 'B', wave: cleared, kills: [], turns: 10 }, { now: 0, rand: RN.rng(1), dev: false }); return p.stones.map((v, i) => v - s0[i]); };
  assert.deepEqual(say([0, 0, 0], 10), [4, 4, 2]); assert.deepEqual(say([0, 0, 1], 10), [4, 4, 2 + RU.RULES.well.deepBonus]);
  assert.deepEqual(say([0, 0, 1], 9), say([0, 0, 0], 9)); assert.equal(RU.RULES.well.deepBonus, 1);
  assert.equal(A.avciRouteMeta(2, 1).rewardDiff, 'deep-clear-bonus'); assert.equal(A.avciRouteMeta(2, 0).rewardDiff, 'none');
});
console.log(`v7_f04: ${n} denetim geçti`);
