// B04 · Kristal Nöbeti haftalık tam sandık tavanı (shared/nobet.js NOBET.weeklyChests), gerçek dispatch ile.
//   node --experimental-default-type=module test/birim/b04_nobet_haftalik.mjs <oyun-son>
// Nöbet kaldırılmaz ve zorunlu olmaz: her yuvaya girilir, savaşılır, sandık alınır. Haftanın ilk kazanılan sandığı tamdır (H1 Köz
// sözleşmesindeki içerik değişmez); aynı haftadaki sonraki sandıklar yalnız akçe verir. Yeni haftada hak yenilenir.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son');
const al = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [{ MemoryStore }, { dispatch }, { botPlayer }, { rng }, { autoPlay }, { setupOf }, N] = await Promise.all(['memstore', 'world', 'bots', 'rng', 'battle', 'modes', 'nobet'].map(al));
let n = 0; const tamam = (ad, f) => { f(); n++; console.log('GECTI', ad); };
const MIN = 60000, GUN = 86400000, pzt = Date.parse('2026-12-14T00:00:00+03:00');
const store = new MemoryStore(), p = botPlayer(551065, 65, .95, 'sancak'); delete p.bot; p.tut.end = 'skip'; p.createdAt = pzt - 30 * GUN; p.akce = 3e7;
const { id } = await store.create('fx', p); const clock = { now: pzt }; let seq = 0;
const act = (type, a = {}) => dispatch(store, id, { type, ...a }, { now: clock.now, rand: rng(65000 + seq++), dev: false, guard: true, bots: true });
const durum = async () => { const w = (await store.byId(id)).state; return { akce: w.akce, yakut: w.yakut, koz: w.embers || 0, muhur: w.seals || 0, tas: w.stones.join(',') }; };
async function yuva(t0, alAn = t0 + 16 * MIN) { // kayıt → dakikada bir savaş → sandık (alAn'da); kazanılmayan nöbet null döner
  clock.now = t0 - 2 * MIN; try { await act('nobet.join'); } catch { return null; }
  for (let m = 1; m <= 14; m++) {
    clock.now = t0 + m * MIN; if ((await store.byId(id)).state.nobet?.over) break;
    let b; try { b = (await act('battle.start', { mode: 'nobet' })).result.battle; } catch { break; }
    const sim = autoPlay(setupOf(b)); clock.now += 45000;
    const r = (await act('battle.finish', { id: b.id, actions: sim.actions })).result; if (r.nobet?.won || r.nobet?.lost) break;
  }
  clock.now = alAn; const once = await durum(); let v = null; try { v = (await act('nobet.view')).result; } catch { }
  let r; try { r = (await act('nobet.claim')).result; } catch { return null; }
  return { r, once, sonra: await durum(), v };
}
const E = N.NOBET.every * MIN;
let s = 1; const kazan = async (hafta, alAn) => { for (; s < 70; s++) { const t0 = pzt + hafta * 7 * GUN + s * E, x = await yuva(t0, alAn); if (x) { s++; return x; } } throw Error('kazanılan nöbet bulunamadı'); };
const a = await kazan(0), b = await kazan(0), c = await kazan(0, pzt + 7 * GUN + 30 * MIN); // c: 1. haftada kazanıldı, sandık 2. haftada alındı
s = 2; const d = await kazan(1);
// e: 2. haftanın son saatlerinde başlayan nöbet, sandığı pazartesi 00:00'dan sonra (pencere hâlâ açıkken) istenir: hak 2. haftadan düşer
let e = null; for (let k = 1; k <= 16 && !e; k++) { const t0 = pzt + 14 * GUN - k * E; e = await yuva(t0, Math.max(pzt + 14 * GUN + MIN, t0 + 16 * MIN)); }
if (!e) throw Error('hafta sonu nöbeti kazanılamadı');
const koz = x => x.sonra.koz - x.once.koz, ayni = x => ['yakut', 'koz', 'muhur', 'tas'].every(k => x.sonra[k] === x.once[k]);
const kozIcerik = N.NOBET.chests[a.r.chest].give.filter(x => x.t === 'ember').reduce((s, x) => s + x.n, 0);

tamam('tavan sabiti: haftada 1 tam sandık', () => assert.equal(N.NOBET.weeklyChests, 1));
tamam('haftanın ilk sandığı tam: Köz sandık içeriği kadar gelir (H1 sözleşmesi: Mavi 3, Yeşil 1)', () => {
  assert(a.r.chest, 'sandık kazanılmadı'); assert.equal(a.r.capped, false); assert(kozIcerik > 0); assert.equal(koz(a), kozIcerik);
  assert.deepEqual([N.NOBET.chests.green, N.NOBET.chests.blue].map(C => C.give.filter(x => x.t === 'ember').reduce((s, x) => s + x.n, 0)), [1, 3]);
});
tamam('aynı haftada kazanılan 2. ve 3. sandık: yalnız akçe (Köz, Yakut, taş, mühür artmaz) — tavan kalkarsa bu denetim kalır', () => {
  for (const x of [b, c]) {
    assert(x.r.chest, 'sandık kazanılmadı'); assert.equal(x.r.capped, true);
    assert(ayni(x), JSON.stringify([x.once, x.sonra])); assert(x.sonra.akce > x.once.akce, 'akçe payı verilmeli');
    assert(x.r.loot.every(l => l.t === 'akce'), JSON.stringify(x.r.loot));
  }
});
tamam('yeni haftada hak yenilenir: sandık yeniden tam', () => { assert.equal(d.r.capped, false); assert.equal(koz(d), N.NOBET.chests[d.r.chest].give.filter(x => x.t === 'ember').reduce((s, x) => s + x.n, 0)); });
tamam('sandığı sonraki haftaya saklamak ek hak vermez (hafta = nöbetin başladığı hafta)', () => {
  assert.equal(c.r.capped, true); assert(ayni(c), JSON.stringify([c.once, c.sonra])); assert.equal(c.r.weekLeft, 1); // yeni haftanın hakkı duruyor
});
tamam('pencere sandığın tam mı akçe mi olacağını claim ile aynı kuralla söyler (chest.full; hafta = nöbetin haftası)', () => {
  for (const [x, ad] of [[a, 'a'], [b, 'b'], [d, 'd'], [e, 'e']]) { assert(x.v?.chest?.chest, `${ad}: pencerede sandık yok`); assert.equal(x.v.chest.full, !x.r.capped, `${ad}: önizleme ${x.v.chest.full} ↔ claim capped ${x.r.capped}`); }
  assert.equal(e.r.capped, true, 'e: 2. haftanın hakkı d ile kullanıldı');
  assert.equal(e.v.weekLeft, 1, 'e: yeni (3.) haftanın hakkı görünür'); assert.equal(e.v.chest.full, false, 'e: eski haftanın sandığı tam gösterilmemeli'); // olumsuz: weekLeft'e bakan eski uyarı burada "tam" derdi
});
const son = (await store.byId(id)).state;
tamam('kayıt: p.nobetW son haftayı ve kullanılan hakkı tutar', () => { assert.equal(son.nobetW.n, 1); assert.equal(N.nobetWeekLeft(son, pzt + 7 * GUN + 2 * E), 0); assert.equal(N.nobetWeekLeft(son, pzt + 14 * GUN + E), 1); assert.equal(N.nobetWeekUsed(son, pzt + E), 0); });
console.log(`b04_nobet_haftalik: ${n} denetim GEÇTİ`);
