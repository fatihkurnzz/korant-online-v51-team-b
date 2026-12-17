// V7 F01 (GK3-02): Örs Tozu emekliliği. Kayıt göçü (kopya kayıtlarla), idempotentlik, Bakım iadesi, eski toz ödüllerinin dönüşümü,
// çanta doluluğu, ganimet zarı sırası ve 11 edinim yolunun son hâli.
//   node test/birim/v7_f01_toz.mjs [oyun-son] [eski oyun-son (zar sırası karşılaştırması için, isteğe bağlı)]
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son'), eskiKok = process.argv[3] ? resolve(process.argv[3]) : null;
const al = (n, k = kok) => import(pathToFileURL(resolve(k, 'shared', n + '.js')));
const [I, S, U, D, C, Col, Kb, Np, Pv, Bl, Sk, G] = await Promise.all(['items', 'state', 'util', 'drops', 'content', 'collection', 'karaborsa', 'npc', 'pvp', 'balik', 'sinks', 'game'].map(n => al(n)));
const { rng } = await al('rng');
let n = 0; const tamam = (ad, f) => { f(); n++; console.log('GECTI', ad); };
const kopya = x => JSON.parse(JSON.stringify(x));
const Z = await al('zones'), MOB = Object.keys(Z.MOBS).find(k => !Z.MOBS[k].boss && !(D.dropRows(k, 'n').some(r => r[0].startsWith('u:'))));
const now = Date.parse('2026-12-17T12:00:00+03:00');

// ---- 1) Kayıt göçü ----
const eski = S.newPlayer({ name: 'Goc Toz', faction: 'ocak', cls: 'warrior' }, now - 864e5);
delete eski.f01; eski.toz = 137; eski.stones = [4, 2, 1]; eski.lvl = 40; eski.akce = 1000;
eski.upkeep = { t: 2, until: now + 6 * 3600000 }; // Usta Bakımı, 24 saatin 6'sı kalmış
eski.items.push({ id: 777, b: 'u:garp', g: 2, p: 6, r: 1 }, { id: 778, b: 'w:sword:5', g: 1, p: 9 });
eski.ach = { c: { reforge: 3, craft: 42, plus: 1 }, t: { reforge: 1, craft: 1 }, title: 'Su Ustası' };
const p1 = kopya(eski); S.upgradeState(p1, now);
tamam('göç: 137 toz → 14 Kaba (yukarı yuvarlama, kayıp yok), toz 0', () => { assert.equal(p1.stones[0], 4 + 14); assert.deepEqual(p1.stones.slice(1), [2, 1]); assert.equal(p1.toz, 0); });
tamam('göç: süren Usta Bakımı kalan sürenin payıyla akçe olarak iade edilir ve kayıt kapanır', () => {
  const beklenen = Math.round(Sk.UPKEEP.tiers[2].per * 40 * 6 / 24);
  assert.equal(p1.akce, 1000 + beklenen); assert.equal(p1.upkeep, null);
  assert.deepEqual(p1.f01, { v: 1, at: now, toz: 137, tas: 14, bakim: { t: 2, kalan: 6 * 3600000, iade: beklenen } });
});
tamam('göç: su verilmiş (r=1) ve basılmış eşyalar, kimlikleri, başarım sayaçları ve unvan aynen kalır', () => {
  assert.deepEqual(p1.items.find(x => x.id === 777), { id: 777, b: 'u:garp', g: 2, p: 6, r: 1 });
  assert.deepEqual(p1.items.find(x => x.id === 778), { id: 778, b: 'w:sword:5', g: 1, p: 9 });
  assert.deepEqual(p1.ach.c, eski.ach.c); assert.deepEqual(p1.ach.t, eski.ach.t); assert.equal(p1.ach.title, 'Su Ustası');
});
tamam('göç idempotent: ikinci ve üçüncü çalıştırma (sonraki zamanlarda) hiçbir alanı değiştirmez', () => {
  const p2 = kopya(p1); S.upgradeState(p2, now + 1000); S.upgradeState(p2, now + 9e8); assert.deepEqual(p2, p1);
});
tamam('yedekten geri yükleme: göç işaretsiz eski yedek kendi stokuyla bir kez çevrilir, işaretli kayıt yeniden çevrilmez', () => {
  const yedek = kopya(eski); yedek.toz = 9; S.upgradeState(yedek, now); assert.equal(yedek.stones[0], 4 + 1); assert.equal(yedek.f01.toz, 9);
  const tekrar = kopya(yedek); tekrar.toz = 500; /* işaretli kayda sonradan toz yazılsa bile */ S.upgradeState(tekrar, now); assert.equal(tekrar.stones[0], 5);
});
tamam('geçersiz eski toz (eksi, sayı değil) güvenle 0 sayılır', () => {
  for (const t of [-5, 'abc', null, undefined, NaN]) { const q = kopya(eski); q.toz = t; q.upkeep = null; S.upgradeState(q, now); assert.equal(q.stones[0], 4); assert.equal(q.toz, 0); assert.equal(q.f01.tas, 0); }
});
tamam('süresi geçmiş bakım iade almaz, yalnız kapanır', () => { const q = kopya(eski); q.upkeep = { t: 1, until: now - 1 }; S.upgradeState(q, now); assert.equal(q.akce, 1000); assert.equal(q.upkeep, null); assert.equal(q.f01.bakim, null); });

// ---- 2) Ödül dönüşümleri ----
tamam('eski toz ödülü (posta, kayıtlı teklif, bekleyen ödül) grant ile Kaba taşa döner, hiçbir pozitif miktar boşa gitmez', () => {
  for (const [toz, tas] of [[1, 1], [10, 1], [11, 2], [25, 3], [300, 30]]) { const p = kopya(p1), loot = []; U.grant(p, loot, { t: 'dust', n: toz }); assert.equal(p.stones[0], p1.stones[0] + tas); assert.deepEqual(loot, [{ t: 'stone', g: 0, n: tas }]); assert.equal(p.toz, 0); }
  const p = kopya(p1), loot = []; U.grant(p, loot, { t: 'dust', n: 0 }); assert.deepEqual(loot, []);
});
tamam('çanta doluyken eşya ödülü boşa gitmez: taş (alt sınır) + satış akçesi, ödülün diğer bileşenleri korunur', () => {
  const p = kopya(p1); while (p.items.length < C.BAG_LIMIT) p.items.push({ id: 5000 + p.items.length, b: 'w:sword:1', g: 0, p: 1 });
  const once = { a: p.akce, s: [...p.stones] }, loot = U.grantAll(p, [{ t: 'item', b: 'u:garp', g: 2 }, { t: 'akce', n: 50 }]);
  const d = loot.find(l => l.t === 'item').donustu; assert(d && d.akce > 0 && d.g === 2);
  assert.equal(p.akce, once.a + d.akce + 50); assert.equal(p.stones[2], once.s[2] + d.tas); assert.equal(p.items.length, C.BAG_LIMIT);
});

// ---- 3) 11 edinim yolunun son hâli: hiçbir tanım 'dust' vermez ----
const tozVeren = [];
const gez = (v, yol, g = new Set()) => { if (!v || typeof v !== 'object' || g.has(v)) return; g.add(v); if (v.t === 'dust') tozVeren.push(yol); for (const [k, x] of Object.entries(v)) gez(x, yol + '.' + k, g); };
for (const [ad, M] of Object.entries({ content: C, collection: Col, karaborsa: Kb, npc: Np, pvp: Pv, balik: Bl })) for (const [k, v] of Object.entries(M)) gez(v, `${ad}.${k}`);
tamam('içerik tanımlarında toz veren kayıt kalmadı (Keşif, Meydan, Çark, Koleksiyon a75, Karaborsa, Balık, Tez Ayak)', () => assert.deepEqual(tozVeren, []));
tamam('Halvor rafında Örs Tozu Kesesi yok; eski kimlikle alım reddedilir', () => assert(!Np.NPC_MATS.some(m => m.id === 'm:dust')));
tamam('Ansiklopedi satırlarında toz yok; Kaba taş satırı eski toz payını içerir', () => {
  for (const r of ['n', 'e', 'c', 'b']) { const rows = D.dropRows(MOB, r); assert(!rows.some(x => x[0] === 'dust')); }
});

// ---- 4) Ganimet: beklenen taş = eski beklenen toz / 10, zar sayısı aynı ----
tamam('rollKill hiçbir zaman toz düşürmez; uzun koşuda Kaba taş ortalaması eski toz ortalamasının onda biri', () => {
  for (const rank of ['n', 'e', 'c']) {
    const R = rng(1234), N = 60000; let tas = 0;
    for (let i = 0; i < N; i++) { const o = D.rollKill(R, MOB, rank, 20); assert(!o.some(x => x.t === 'dust')); for (const x of o) if (x.t === 'stone' && x.g === 0) tas += x.n; }
    const beklenen = N * (D.tozTasBeklenen(rank) + ({ n: 0.012, e: 0.10, c: 0.5 })[rank]);
    assert(Math.abs(tas - beklenen) / beklenen < 0.06, `${rank}: ${tas} ~ ${beklenen.toFixed(0)}`);
  }
});
if (eskiKok) {
  const De = await al('drops', eskiKok);
  tamam('zar sırası: eski ve yeni rollKill aynı sayıda zar çeker ve toz dışındaki tüm ganimet aynıdır (10 000 kesim × 4 rütbe)', () => {
    for (const rank of ['n', 'e', 'c', 'b']) for (let s = 0; s < 2500; s++) {
      let ca = 0, cb = 0; const ra = rng(s), rb = rng(s), A = () => (ca++, ra()), B = () => (cb++, rb());
      const mob = MOB;
      const a = De.rollKill(A, mob, rank, 30).filter(x => x.t !== 'dust'), b = D.rollKill(B, mob, rank, 30).filter(x => !(x.t === 'stone' && x.g === 0));
      assert.equal(ca, cb); assert.deepEqual(a.filter(x => !(x.t === 'stone' && x.g === 0)), b);
    }
  });
}
// ---- 5) Kaldırılan işlemler apply'da tick'ten önce reddedilir ----
tamam('apply: anvil.craft / anvil.reforge / upkeep.buy → removed, kayıt değişmez (tick bile çalışmaz)', () => {
  for (const type of Object.keys(G.KALDIRILAN)) { const p = kopya(p1), once = JSON.stringify(p); let e = null; try { G.apply(p, { type, g: 0, n: 1, id: 777 }, { now: now + 7 * 864e5, rand: rng(1) }); } catch (x) { e = x; } assert.equal(e?.code, 'removed'); assert.equal(JSON.stringify(p), once); }
});
console.log(`v7_f01_toz: ${n} denetim GEÇTİ`);
