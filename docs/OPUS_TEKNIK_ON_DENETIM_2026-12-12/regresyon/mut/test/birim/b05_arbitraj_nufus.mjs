// B05 · Tüccar → yapay Pazar alıcısı arbitrajı kapalı; yapay nüfus Bereket'i sistematik olarak bir ırka vermez.
//   node --experimental-default-type=module test/birim/b05_arbitraj_nufus.mjs <oyun-son>
// Arbitraj: Tüccar tezgâhından alınan her eşya (iki halk, 4 sınıf, Sv1–65) için yapay alıcının ödeyeceği en yüksek fiyat (world.js
// botBuyCeil) tezgâh fiyatını aşamaz; ilan ücreti ve vergi düşmeden bile kâr yoktur. Olumsuz denetim: eski kural (adil değer × buyHi)
// aynı tezgâhta kârlı döngü üretiyordu; düşen (tezgâhta olmayan) eşyanın tavanı ise değişmedi (pazar çalışmaya devam eder).
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son');
const al = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [W, NP, G, { newPlayer }, { MemoryStore }, NU, I] = await Promise.all(['world', 'npc', 'guard', 'state', 'memstore', 'nufus', 'items'].map(al));
let n = 0; const tamam = (ad, f) => Promise.resolve(f()).then(() => { n++; console.log('GECTI', ad); });
const now = Date.parse('2026-12-14T12:00:00+03:00');

const raf = [];
for (const f of ['sancak', 'ocak']) for (const cls of ['warrior', 'rogue', 'priest', 'mage']) for (const lvl of [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65]) {
  const p = newPlayer({ name: 'Raf Denek', faction: f, cls }, now); p.lvl = lvl;
  const sh = NP.merchantShelves(p, now);
  for (const r of [...sh.weapons, ...sh.armors]) {
    const q = newPlayer({ name: 'Raf Denek', faction: f, cls }, now); q.lvl = lvl; q.akce = 1e9;
    try { NP.NPC_HANDLERS['npc.buy'](q, { id: r.id }, { now }); } catch { continue; } // sınıfı/seviyesi tutmayan satır
    raf.push({ f, cls, lvl, row: r, item: q.items.at(-1) });
  }
}
await tamam(`tezgâh örneklemi dolu (${raf.length} alım; Paper setleri dahil)`, () => {
  assert(raf.length > 400, 'örneklem ' + raf.length);
  assert(I.PAPER_IDS.every(b => raf.some(x => x.item.b === b)), 'Paper setlerinin hepsi örneklemde');
});
await tamam('yapay alıcı tezgâh eşyasına tezgâh fiyatından fazlasını ödemez (kârlı döngü yok)', () => {
  const kar = raf.filter(x => Math.floor(W.botBuyCeil(x.item)) > x.row.price);
  assert.deepEqual(kar.map(x => `${x.item.b}@${x.lvl}: tavan ${Math.floor(W.botBuyCeil(x.item))} > tezgâh ${x.row.price}`).slice(0, 5), []);
});
await tamam('olumsuz denetim: eski tavan (adil değer × buyHi) aynı tezgâhta kârlı döngü veriyordu', () => {
  const eski = raf.filter(x => Math.floor(G.fairValue(x.item) * W.BOT_MARKET.buyHi) > x.row.price);
  assert(eski.length > 0, 'eski kural da kârsızsa bu test hiçbir şeyi ölçmüyor');
});
await tamam('tezgâhta olmayan (düşen) eşyanın alım tavanı değişmedi', () => {
  for (const item of [{ b: 'w:sword:3', g: 1, p: 1 }, { b: 'a:warrior:4:chest', g: 1, p: 3 }, { b: 'w:sword:3', g: 0, p: 1, r: 1 }, { b: 'u:beykemeri', g: 2, p: 0 }])
    assert.equal(W.botBuyCeil(item), G.fairValue(item) * W.BOT_MARKET.buyHi, JSON.stringify(item));
});
await tamam('yapay nüfus 104 hafta boyunca iki ırkta eşit: Bereket yapay nüfustan doğmaz', async () => {
  const s = new MemoryStore();
  for (let w = 0; w < 104; w++) {
    const st = await NU.nufusStatus(s, { now: now + w * 7 * 86400000, bots: true });
    assert.equal(st.act.ocak, st.act.sancak, `hafta ${w}: ${JSON.stringify(st.act)}`);
    assert.equal(st.reg.ocak, st.reg.sancak, `hafta ${w}: kayıt`);
    assert.equal(st.minor, null, `hafta ${w}: Bereket ${st.minor}`);
    assert.equal(st.closed, null, `hafta ${w}: kapalı ırk ${st.closed}`);
  }
});
console.log(`b05_arbitraj_nufus: ${n} denetim GEÇTİ`);
