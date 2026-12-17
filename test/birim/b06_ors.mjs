// B06 · Örs: toplu seçim süzgeci, su verilmiş eski eşyaların statları, V7 F01 tek işlemli Örs ve kaldırılan işlemlerin reddi.
//   node --experimental-default-type=module test/birim/b06_ors.mjs <oyun-son>
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son');
const al = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const I = await al('items');
let n = 0; const tamam = (ad, f) => { f(); n++; console.log('GECTI', ad); };

tamam('toplu seçim: +1 başlayan silah/zırh ve +0 takı seçilir; basılmış ya da su verilmiş eşya seçilmez', () => {
  const sec = x => I.islenmemis(x);
  assert.equal(sec({ b: 'w:sword:3', g: 0, p: 1 }), true);          // eski süzgeç (p === 0) bunu seçmiyordu
  assert.equal(sec({ b: 'a:warrior:2:chest', g: 0, p: 1 }), true);
  assert.equal(sec({ b: 'u:beykemeri', g: 2, p: 0 }), true);        // takı +0'dan başlar
  assert.equal(sec({ b: 'w:sword:3', g: 0, p: 2 }), false);         // basılmış
  assert.equal(sec({ b: 'u:beykemeri', g: 2, p: 1 }), false);       // basılmış takı
  assert.equal(sec({ b: 'w:sword:3', g: 0, p: 1, r: 1 }), false);   // su verilmiş
  assert.equal(I.minPlus('w:sword:3'), 1); assert.equal(I.minPlus('u:beykemeri'), 0);
});
tamam('arayüz aynı kuralı kullanır (ui-town.js pickGrade → islenmemis; eski p === 0 süzgeci yok)', () => {
  const src = readFileSync(resolve(kok, 'js/ui-town.js'), 'utf8'), satir = src.split('\n').find(l => l.startsWith('ACT.pickGrade'));
  assert(satir && satir.includes('islenmemis(x)') && !/x\.p === 0/.test(satir), satir);
});
tamam('Su Verme: 149 eşsizin hiçbirinde büyü (INT) ya da element statı geride kalmaz (eski: 12 eşsiz)', () => {
  const KEYS = ['int', 'fire', 'bolt', 'elx', 'mag'], kotu = [];
  for (const id of Object.keys(I.UNIQUES)) {
    const b = 'u:' + id, p = Math.max(I.REFORGE.minPlus, I.minPlus(b)), a = I.itemStats({ b, g: 2, p }), s = I.itemStats({ b, g: 2, p, r: 1 });
    for (const k of KEYS) if ((a[k] || 0) > 0 && !((s[k] || 0) > a[k])) kotu.push(`${b}.${k}: ${a[k]} → ${s[k]}`);
  }
  assert.deepEqual(kotu, []);
});
tamam('V7 F01: Örs yalnız + Basma sunar; Su Ver, Taş Üret ve Bakım sayfaları yok, Parçala/Sat Çanta penceresinde', () => {
  const src = readFileSync(resolve(kok, 'js/ui-town.js'), 'utf8');
  const ors = src.slice(src.indexOf('ACT.anvil = () =>'), src.indexOf('ACT.breakWin'));
  assert(ors.includes('anvilUp()') && !/anvilReforge\(\)|anvilStone\(\)|bakimPage\(\)/.test(ors), 'Örs penceresi tek işlem değil');
  assert(!/data-a="craft"/.test(src), 'Taş Üret düğmesi kalmamalı');
  assert(/ACT\.breakWin/.test(src) && /item\.dismantle/.test(src), 'Parçala yolu yok');
});
{ // V7 F01: kaldırılan işlemler ortak katmanda yan etkisiz reddedilir; Parçala taş + akçe verir
  const [{ MemoryStore }, { dispatch }, { newPlayer }, { rng }] = await Promise.all(['memstore', 'world', 'state', 'rng'].map(al));
  const now = Date.parse('2026-12-14T12:00:00+03:00'), store = new MemoryStore(), p = newPlayer({ name: 'Ors Denek', faction: 'sancak', cls: 'mage' }, now);
  p.tut.end = 'skip'; p.lvl = 65; p.akce = 1e6; p.stones = [50, 50, 50];
  p.items.push({ id: 9001, b: 'w:staff:7', g: 0, p: 7 }, { id: 9002, b: 'u:garp', g: 2, p: 7 }, { id: 9003, b: 'w:staff:5', g: 1, p: 1 });
  const { id } = await store.create('fx', p); const once = JSON.stringify((await store.byId(id)).state);
  const env = { now: now + 1000, rand: rng(5), dev: false, guard: true, bots: false };
  for (const a of [{ type: 'anvil.craft', g: 0, n: 1 }, { type: 'anvil.reforge', id: 9002 }, { type: 'upkeep.buy', id: 'usta' }]) {
    let hata = null; try { await dispatch(store, id, a, env); } catch (e) { hata = e; }
    tamam(`${a.type} reddedilir ('removed') ve kayıt değişmez`, () => { assert(hata && hata.code === 'removed', String(hata && (hata.code || hata.message))); });
  }
  const sonra = JSON.stringify((await store.byId(id)).state);
  tamam('reddedilen üç işlemden sonra kayıt bayt bayt aynı (harcama, ödül, sayaç, bildirim, bakım kaydı yok)', () => assert.equal(sonra, once));
  const r = (await dispatch(store, id, { type: 'item.dismantle', ids: [9001, 9002, 9003] }, env)).result, q = (await store.byId(id)).state;
  tamam(`Parçala: kademeye uygun taş + akçe (${JSON.stringify(r)})`, () => {
    assert(Array.isArray(r.tas) && r.tas.length === 3 && r.akce > 0 && r.toz === undefined);
    assert(r.tas[2] >= 1, 'Eşsiz eşya Usta taşı vermeli');
    assert.deepEqual(q.stones, [50 + r.tas[0], 50 + r.tas[1], 50 + r.tas[2]]); assert.equal(q.toz, 0);
    assert(!q.items.some(x => x.id >= 9001 && x.id <= 9003));
  });
  tamam('Parçala beklenen değeri eski toz değerini kademe taşına çevirir (dustYield / STONES[g].dust)', () => {
    const it = { b: 'u:garp', g: 2, p: 7 }, b = I.parcalaBeklenen(it);
    assert.equal(b.g, 2); assert(Math.abs(b.tas - I.dustYield(it) / I.STONES[2].dust) < 1e-12); assert(b.akce >= 1 && b.akce < I.sellPrice(it));
  });
}
{ // ECON-08: bir taş her yerde tek adla anılır (Meydan Marketi'ndeki İnce taş eskiden "Usta İşi Bileği Taşı" diye satılıyordu)
  const taslar = [];
  const gez = (v, yol, gorulen = new Set()) => {
    if (!v || typeof v !== 'object' || gorulen.has(v)) return; gorulen.add(v);
    if (typeof v.name === 'string' && v.give?.t === 'stone' && Number.isInteger(v.give.g)) taslar.push({ yol, name: v.name, g: v.give.g });
    for (const [k, x] of Object.entries(v)) gez(x, `${yol}.${k}`, gorulen);
  };
  for (const m of ['content', 'clan', 'karaborsa', 'nobet', 'sinks', 'daily']) {
    let M; try { M = await al(m); } catch { continue; }
    for (const [k, v] of Object.entries(M)) gez(v, `${m}.${k}`);
  }
  const ad = (t) => t.name.replace(/^\d+ /, '');
  const yanlis = taslar.filter(t => ad(t) !== I.STONES[t.g].name);
  tamam(`taş adları: taş veren ${taslar.length} ödül/dükkân kaydı taşın asıl adını (Kaba/İnce/Usta Bileği Taşı) kullanır`, () => {
    assert(taslar.length >= 5 && taslar.some(t => t.yol.startsWith('content.ARENA_SHOP')), 'taş kayıtları bulunamadı');
    assert.deepEqual(yanlis, []);
  });
  tamam('olumsuz denetim: Meydan Marketi İnce taşına eski "Usta İşi" adı verilirse denetim yakalar', () => {
    const t = taslar.find(t => t.yol.startsWith('content.ARENA_SHOP') && t.g === 1);
    assert(t && ad({ ...t, name: 'Usta İşi Bileği Taşı' }) !== I.STONES[t.g].name);
  });
}
console.log(`b06_ors: ${n} denetim GEÇTİ`);
