// B2 Ö2 · sürümlü kit seçici (shared/kitsecici.js): v1 eski kuralla birebir, v2 yalnız rahiplerde, belirlenimci, yasal.
//   node --experimental-default-type=module test/birim/kitsecici.mjs <oyun-son>
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son');
const al = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [K, { SKILLS }, { PATHS }, { CLASS_KEYS }, H, Bots] = await Promise.all(['kitsecici', 'skills', 'paths', 'content', 'hero', 'bots'].map(al));
let n = 0;
const tamam = (ad, f) => { f(); n++; console.log('GECTI', ad); };
// Dondurulmuş koşucunun (0c24d83 tools/denge/meydan_kalibre.mjs) satır içi v1 puanlayıcısı — kaynaktan okunur, elle kopyalanmaz
const kosucu = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../tools/denge/meydan_kalibre.mjs'), 'utf8');
const ifade = kosucu.match(/const score=(s=>s\.fx\.reduce\(.*?\/\(1\+\.12\*\(s\.cd\|\|0\)\));/)[1];
const eskiV1 = (acik, ctl) => { process.env.KIT = ctl ? 'control' : 'damage'; const score = eval(ifade); return [...acik].sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id)).slice(0, 5).map(x => x.id); };
const bot = (path, L, k) => { const cls = CLASS_KEYS.indexOf(PATHS[path].cls); for (let j = 0; j < 100; j++) { const p = Bots.botPlayer((100000 + k * 400 + 4 * j + cls) >>> 0, L, 1, 'sancak', 'pvpSolo'); if (p.heroes.h0.path === path) return p; } throw Error('yol'); };
const hucreler = [];
for (const path of Object.keys(PATHS)) for (let L = 12; L <= 65; L++) {
  const p = bot(path, L, L), st = H.heroStats(p, 'h0');
  hucreler.push({ path, L, open: H.unlockedSkills(p, 'h0').map(x => SKILLS[x]).filter(Bots.soloPvpSkill), kah: { yol: path, maxHp: st.maxHp, healPct: st.mods.healPct } });
}

tamam('v1, dondurulmuş koşucunun satır içi puanlayıcısıyla 54×8×2 hücrede birebir aynı', () => {
  for (const h of hucreler) for (const ctl of [true, false]) assert.deepEqual(K.duelKit(h.open, ctl, 1, h.kah), eskiV1(h.open, ctl), `${h.path} ${h.L} ${ctl}`);
});
tamam('v2 rahip dışı altı uzmanlıkta v1 ile aynı (kapsam dışı değişiklik yok)', () => {
  for (const h of hucreler.filter(x => !['otaci', 'bozan'].includes(x.path))) for (const ctl of [true, false]) assert.deepEqual(K.duelKit(h.open, ctl, 2, h.kah), K.duelKit(h.open, ctl, 1, h.kah));
});
tamam('v2 yasal ve işlevli: yalnız açık yetenek, tekrar yok, ≤5 yuva, açıksa asgari saldırı, şifa tavanı, işlevsiz düz şifa yok', () => {
  const saldiri = s => s.fx.some(f => f.k === 'dmg' || f.k === 'det'), duz = s => s.fx.some(f => f.k === 'heal') && !saldiri(s);
  for (const h of hucreler.filter(x => ['otaci', 'bozan'].includes(x.path))) for (const ctl of [true, false]) {
    const kit = K.duelKit(h.open, ctl, 2, h.kah), S = kit.map(x => SKILLS[x]);
    assert.ok(kit.length <= 5 && new Set(kit).size === kit.length);
    assert.ok(kit.every(x => h.open.some(s => s.id === x)), 'yalnız açık yetenek');
    const acikSaldiri = h.open.filter(saldiri).length, istenen = Math.min(acikSaldiri, K.SENARYO.saldiriAsgari[ctl ? 'control' : 'other']);
    assert.ok(S.filter(saldiri).length >= istenen, `${h.path} ${h.L}: saldırı`);
    assert.ok(S.filter(duz).length <= K.SENARYO.sifaTavan[ctl ? 'control' : 'other'], `${h.path} ${h.L}: şifa tavanı`);
    const carpan = h.path === 'bozan' ? 0.44 : 0.29;
    for (const s of S.filter(duz)) assert.ok(s.fx.filter(f => f.k === 'heal').reduce((a, f) => a + (f.flat || 0), 0) * carpan >= K.SENARYO.islevsiz * h.kah.maxHp, `${h.path} ${h.L}: işlevsiz şifa ${s.id}`);
  }
});
tamam('belirlenimci: aynı girdi aynı kit; girdi sırası sonucu değiştirmez', () => {
  for (const h of hucreler.filter((_, i) => i % 7 === 0)) for (const v of [1, 2]) assert.deepEqual(K.duelKit([...h.open].reverse(), true, v, h.kah), K.duelKit(h.open, true, v, h.kah));
});
tamam('bilinmeyen sürüm reddedilir; ürün sürümü kayıtlı (botParty kit alanı)', () => {
  assert.throws(() => K.duelKit([], true, 4, { yol: 'otaci', maxHp: 1 }));
  assert.throws(() => K.duelKit([], true, 0, { yol: 'otaci', maxHp: 1 }));
  assert.ok(K.KIT_SURUMLERI.includes(K.KIT_URUN));
  const b = Bots.botFromId('bot:123456:44:80', 'pvpSolo');
  assert.equal(b.kit, K.KIT_URUN);
  assert.equal(Bots.botFromId('bot:123456:44:80').kit, undefined, 'Meydan dışı yapay oyuncu kaydı değişmez');
});
tamam('v3 (REV04): v1 ile birebir; yalnız saldırısız rahip kontrol kitine 1 saldırı (kapsam otaci kontrol Sv54–65)', () => {
  const saldiri = s => s.fx.some(f => f.k === 'dmg' || f.k === 'det'), duz = s => s.fx.some(f => f.k === 'heal') && !saldiri(s);
  const degisen = new Set();
  for (const h of hucreler) for (const ctl of [true, false]) {
    const a = K.duelKit(h.open, ctl, 1, h.kah), b = K.duelKit(h.open, ctl, 3, h.kah);
    assert.deepEqual(K.duelKit([...h.open].reverse(), ctl, 3, h.kah), b, 'belirlenimci');
    if (a.join() === b.join()) { assert.ok(!(ctl && ['otaci', 'bozan'].includes(h.path) && h.open.some(saldiri) && !a.some(x => saldiri(SKILLS[x]))), `${h.path} ${h.L}: saldırısız kit kalmamalı`); continue; }
    degisen.add(`${h.path}:${ctl}:${h.L}`);
    assert.ok(ctl && ['otaci', 'bozan'].includes(h.path), 'yalnız rahip kontrol kiti');
    assert.ok(!a.some(x => saldiri(SKILLS[x])), 'v1 kitinde saldırı yoktu');
    const cik = a.filter(x => !b.includes(x)), gir = b.filter(x => !a.includes(x));
    assert.equal(cik.length, 1); assert.equal(gir.length, 1);
    assert.ok(duz(SKILLS[cik[0]]) && saldiri(SKILLS[gir[0]]) && h.open.some(s => s.id === gir[0]), 'düz şifa → açık yasal saldırı');
    assert.equal(b.length, a.length);
  }
  assert.deepEqual([...degisen].sort(), Array.from({ length: 12 }, (_, i) => `otaci:true:${54 + i}`).sort());
});
tamam('ürün botu (botDuelBuild) ile tek kaynak aynı kiti üretir', () => {
  for (const path of ['otaci', 'bozan', 'sur', 'boran']) for (const L of [20, 44, 60]) {
    const p = bot(path, L, L), prof = Bots.duelProfile(path, L);
    if (prof === 'default') continue;
    const st = H.heroStats(p, 'h0'), open = H.unlockedSkills(p, 'h0').map(x => SKILLS[x]).filter(Bots.soloPvpSkill);
    assert.deepEqual(p.heroes.h0.act, K.duelKit(open, prof === 'vital', K.KIT_URUN, { yol: path, maxHp: st.maxHp, healPct: st.mods.healPct }, H.LOADOUT_ACTIVES));
  }
});
console.log(`kitsecici: ${n} test GECTI`);
