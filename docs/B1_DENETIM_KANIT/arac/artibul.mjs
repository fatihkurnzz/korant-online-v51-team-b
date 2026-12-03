// +5 koruması: gerçek shared/game.js işleyicisi, her zar değeri; node artibul.mjs <oyun-son>
import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const L = n => import(pathToFileURL(resolve(process.argv[2], 'shared', n + '.js')).href);
const M = Object.assign({}, ...await Promise.all(['content', 'items', 'state', 'game', 'util', 'realm'].map(L)));
let r = { ihlal: [], sayim: {} }; const sayac = (k) => r.sayim[k] = (r.sayim[k] || 0) + 1;
for (const faction of ['sancak', 'ocak']) for (const base of ['a:warrior:0:helm', 'w:sword:0']) for (const g of [0, 1, 2]) for (let p0 = 1; p0 <= 9; p0++) for (const charm of [false, true]) for (let k = 0; k < 40; k++) {
  const now = Date.UTC(2026, 11, 3); const pl = M.newPlayer({ name: 'Deneme Ors', faction, cls: 'warrior' }, now); pl.lvl = 65; pl.tut.end = 'skip'; pl.akce = 1e9; pl.stones = [999, 999, 999]; pl.charms = 5; pl.embers = 0;
  const it = M.addItem(pl, base, g, { p: p0 }); if (!it) continue; const rand = (k + 0.5) / 40;
  try { const res = M.apply(pl, { type: 'anvil.upgrade', id: it.id, charm }, { now, rand: () => rand }); const son = pl.items.find(x => x.id === it.id).p; sayac(res.out);
    if (p0 >= 5 && son < 5) r.ihlal.push(['+5 altına indi', base, g, p0, son, res.out]);
    if (p0 <= 5 && res.out === 'drop') r.ihlal.push(['+5 ve altında drop', base, g, p0]);
    if (res.out === 'drop' && son !== Math.max(5, p0 - 1)) r.ihlal.push(['drop sonrası artı yanlış', p0, son]);
    if (res.out === 'ok' && son !== p0 + 1) r.ihlal.push(['ok ama artı', p0, son]);
    if (charm && p0 > 5 && res.out === 'drop') r.ihlal.push(['muska varken drop', p0]);
    if (!it) r.ihlal.push(['eşya yok oldu']); } catch (e) { sayac('red:' + e.code); }
}
console.log(JSON.stringify({ ihlalSayisi: r.ihlal.length, ihlal: r.ihlal.slice(0, 5), sayim: r.sayim }));
process.exit(r.ihlal.length ? 1 : 0);
