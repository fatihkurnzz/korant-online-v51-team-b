// B2 artı tavanı (REV02 §4): item.equip yeni yasa dışı kuşanımı reddeder; yasal ve eski kayıt eşyaları korunur.
//   node --experimental-default-type=module test/birim/arti_tavani.mjs <oyun-son>
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son');
const al = ad => import(pathToFileURL(resolve(kok, 'shared', ad + '.js')));
const [I, G, S] = await Promise.all([al('items'), al('game'), al('state')]);
const M = { ...I, ...G, ...S };
let n = 0;
const tamam = (ad, f) => { f(); n++; console.log('GECTI', ad); };

function oyuncu(cls = 'warrior') {
  const p = M.newPlayer({ name: 'Test', faction: 'sancak', cls }, 0);
  p.lvl = 65; p.tut.end = 'skip';
  return p;
}
const ekle = (p, b, g, artı) => { const it = { id: p.nextItem++, b, g, p: artı }; p.items.push(it); return it; };
const kusan = (p, it) => G.apply(p, { type: 'item.equip', id: it.id }, { now: 0 });
const red = (p, it) => assert.throws(() => kusan(p, it), e => e.code === 'over-plus' || /kuşanamaz/.test(e.message));

tamam('normal eşya: +10 (MAX_PLUS) kuşanılır, +11 ve kesirli reddedilir (negatif artı tick/normItem ile tabana çekilir); Örs tavanı aynı', () => {
  const p = oyuncu();
  const t = M.tierForLevel(65);
  kusan(p, ekle(p, `w:sword:${t}`, 1, 10));
  red(p, ekle(p, `w:sword:${t}`, 1, 11));
  red(p, ekle(p, `w:sword:${t}`, 1, 7.5));
  assert.equal(M.maxPlusOf({ b: `w:sword:${t}` }), M.MAX_PLUS);
  assert.equal(M.upOdds({ b: `w:sword:${t}`, g: 1, p: 10 }).ok, 0); // Örs +10'da durur (değişmedi)
});

tamam('KO takısı (maxP 2): +2 kuşanılır, eski kayıt +3 korunur, +4 ve üstü (doğrusal dışkestirim bölgesi) reddedilir', () => {
  const p = oyuncu();
  const ko = Object.entries(I.SPECIAL).find(([, X]) => X.z && X.maxP === 2)[0];
  assert.equal(M.maxPlusOf({ b: ko }), 2);
  kusan(p, ekle(p, ko, 2, 2));
  kusan(p, ekle(p, ko, 2, 3));
  red(p, ekle(p, ko, 2, 4));
  red(p, ekle(p, ko, 2, 7));
});

tamam('Troll King küpesi (maxP 5): +5 kuşanılır, +6 reddedilir', () => {
  const p = oyuncu();
  const tk = Object.entries(I.SPECIAL).find(([, X]) => X.z && X.maxP === 5)[0];
  kusan(p, ekle(p, tk, 2, 5));
  red(p, ekle(p, tk, 2, 6));
});

tamam('itemStats değişmedi: tavan üstü eşyanın statı eski formülle aynı (sessiz kırpma yok)', () => {
  const ko = Object.entries(I.SPECIAL).find(([, X]) => X.z && X.maxP === 2)[0];
  const X = I.SPECIAL[ko];
  const k = Object.keys(X).find(x => Array.isArray(X[x]) && X[x].length > 1 && ['def', 'str', 'dex', 'hp', 'vit', 'int', 'mp'].includes(x));
  const a = X[k], i = 7;   // z tablosu: indis = artı; tablo dışında doğrusal sürdürme (değişmemiş kural)
  const beklenen = Math.round(a[a.length - 1] + (a[a.length - 1] - a[a.length - 2]) * (i - a.length + 1));
  assert.equal(I.itemStats({ id: 1, b: ko, g: 2, p: 7 })[k], beklenen);
});

tamam('reddedilen kuşanım durumu değiştirmez (atomik)', () => {
  const p = oyuncu();
  const t = M.tierForLevel(65);
  const once = JSON.stringify(p.heroes);
  try { kusan(p, ekle(p, `w:sword:${t}`, 1, 12)); } catch { /* beklenen */ }
  assert.equal(JSON.stringify(p.heroes), once);
});
console.log(`arti_tavani: ${n} test GECTI`);
