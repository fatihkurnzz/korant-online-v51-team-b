// B06 · Örs: toplu seçim süzgeci, Su Verme'nin büyü/element statları, Örs sekmelerinin gerçek eylemlere bağlı olması.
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
tamam('Su Verme önizlemesi gerçek statla aynı: önizleme itemStats({ …, p: minPlus, r: r + 1 }) değerini okur', () => {
  const src = readFileSync(resolve(kok, 'js/ui-town.js'), 'utf8');
  assert(/Su verilince \(\+\$\{minPlus\(x\.b\)\}\)/.test(src), 'önizleme başlığı artının sıfırlandığını söylemeli');
  assert(/Su verilince[^\n]*reforgePreview\(x\)/.test(src) && !/Su verilince[^\n]*filter\(k => !isCoef\(k\)\)/.test(src), 'arayüz önizlemesi reforgePreview kullanmalı; dirençleri gizleyen eski süzgeç olmamalı');
  const x = { b: 'u:garp', g: 2, p: 7 }, once = I.itemStats(x), sonra = I.itemStats({ ...x, p: I.minPlus(x.b), r: 1 }), ayniArti = I.itemStats({ ...x, r: 1 });
  assert(ayniArti.int > once.int && ayniArti.bolt > once.bolt, 'aynı artıda su verilmiş eşya büyü/element statında güçlü olmalı');
  assert(sonra.atk > 0 && sonra.int > 0);
});
tamam('Örs sekmeleri: Güçlendir, Su Ver, Taş Üret, Bakım sayfaları pencereden açılır ve gerçek eylemlere bağlıdır', () => {
  const src = readFileSync(resolve(kok, 'js/ui-town.js'), 'utf8'), game = ['game', 'daily', 'sinks'].map(f => readFileSync(resolve(kok, 'shared', f + '.js'), 'utf8')).join('');
  const sayfa = src.match(/const ORS_PAGE = \{([^}]*)\}/)?.[1] || '';
  for (const f of ['anvilUp', 'anvilReforge', 'anvilStone', 'bakimPage']) assert(sayfa.includes(f + '()'), `ORS_PAGE ${f} çağırmıyor`);
  for (const a of ["'anvil.craft'", "'anvil.reforge'"]) assert(game.includes(a), `kural yok: ${a}`);
  assert(/data-a="craft"/.test(src), 'Taş Üret düğmesi (Örs Tozu harcama yolu) yok');
});
{ // Önizleme = gerçek: anvil.reforge gerçek dispatch'iyle su verilen eşyanın HER stati önizlemedeki "sonra" değeriyle aynı
  const [{ MemoryStore }, { dispatch }, { newPlayer }, { rng }] = await Promise.all(['memstore', 'world', 'state', 'rng'].map(al));
  const now = Date.parse('2026-12-14T12:00:00+03:00'), store = new MemoryStore(), p = newPlayer({ name: 'Su Denek', faction: 'sancak', cls: 'mage' }, now);
  p.tut.end = 'skip'; p.lvl = 65; p.akce = 1e9; p.stones[2] = 1e4;
  const ornek = [['u:garp', 7], ['u:beykemeri', 8], ['u:iskolyesi', 10], ['u:kanasa', 7], ['u:clericear', 9], ['w:staff:7', 7], ['a:mage:7:chest', 8], ['w:sword:7', 10]];
  for (const [b, pl] of ornek) p.items.push({ id: 9000 + p.items.length, b, g: I.gradeOf(b, 1), p: pl });
  const { id } = await store.create('fx', p); let kapsam = 0, gizliDusus = 0, seq = 0;
  for (const it of (await store.byId(id)).state.items.filter(x => x.id >= 9000)) {
    const on = I.reforgePreview(it);
    const r = (await dispatch(store, id, { type: 'anvil.reforge', id: it.id }, { now, rand: rng(77 + seq++), dev: false, guard: true, bots: false })).result;
    const gercek = I.itemStats(r.item), anahtar = new Set(Object.keys(gercek).filter(k => I.STAT_LABEL[k] && gercek[k]));
    for (const { k, once, sonra } of on) { assert.equal(sonra, gercek[k] || 0, `${it.b} ${k}: önizleme ${sonra} ≠ gerçek ${gercek[k]}`); anahtar.delete(k); kapsam++; if (I.isCoef(k) && sonra < once) gizliDusus++; }
    assert.deepEqual([...anahtar], [], `${it.b}: önizlemede olmayan gerçek stat`);
  }
  tamam(`önizleme = gerçek (anvil.reforge dispatch, ${ornek.length} eşya, ${kapsam} stat)`, () => assert(kapsam > 30));
  tamam(`olumsuz denetim: dirençlerde gerçek düşüş var (${gizliDusus} stat) — eski önizleme isCoef süzgeciyle bunları gizliyordu`, () => assert(gizliDusus > 0));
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
