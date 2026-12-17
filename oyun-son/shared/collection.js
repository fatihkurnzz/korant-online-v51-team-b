// P35: 698 koleksiyon tabanı (eşya çeşidi); nadirlik bitleri yalnız rozettir. Koleksiyon kalıcı güç/stat VERMEZ.
// V51 (kullanıcı kararı 10.12.2026): tek seferlik kilometre taşı ödülleri (COLLECTION_REWARDS). Ödüller sarf malzemesidir
// (Yakut, taş, toz, muska, mühür); XP, enerji, stat ya da PvP gücü içermez.
import {allBases, itemBase, gradeOf} from './items.js';
const BASES = allBases(), KNOWN = new Set(BASES);
const validBits = (b,bits) => KNOWN.has(b) && Number.isInteger(bits) && bits > 0 && bits <= 7 ? bits & (itemBase(b).unique ? 4 : 3) : 0;
const bitOf = it => it && KNOWN.has(it.b) && Number.isInteger(it.g) && it.g >= 0 && it.g <= 3 ? 1 << gradeOf(it.b,it.g) : 0;
export function mergeCollection(p) {
  const m = new Map(); const put = (b,bits) => { const n = validBits(b,bits); if(n) m.set(b,(m.get(b)||0)|n); };
  const c=p.collection;
  if(c?.v===2 && Array.isArray(c.items)) for(const row of c.items) { if(Array.isArray(row)&&row.length===2) put(row[0],row[1]); }
  if(c?.v===1 && Array.isArray(c.items)) for(const key of c.items) { if(typeof key!=='string')continue;const i=key.lastIndexOf('|'),g=key.slice(i+1);if(i>0&&/^[0-3]$/.test(g)){const b=key.slice(0,i);put(b,bitOf({b,g:Number(g)}));} }
  for(const it of Array.isArray(p.items)?p.items:[]) if(it) put(it.b,bitOf(it));
  return {v:2,items:[...m].sort(([a],[b])=>a<b?-1:a>b?1:0)};
}
// Called before mutations for legacy accounts and at first award for new accounts.
export function ensureCollection(p) {
  if(p.collection?.v!==2 || !Array.isArray(p.collection.items) || p.p35CollectionPolicy!==1){p.collection=mergeCollection(p);p.p35CollectionPolicy=1;}
  return p.collection;
}
export function recordCollection(p,it) {
  const bits=bitOf(it); if(!bits)return;
  const c=ensureCollection(p),row=c.items.find(x=>x[0]===it.b);
  if(row)row[1]|=bits;else c.items.push([it.b,bits]);
}
export function collectionView(p) {
  const m=new Map(mergeCollection(p).items);
  return {collected:m.size,total:BASES.length,items:BASES.map(b=>{const B=itemBase(b),bits=m.get(b)||0;return {b,name:B.name,kind:B.kind,unique:!!B.unique,owned:!!bits,badges:[0,1,2].filter(g=>bits&(1<<g))};})};
}

// ---------- Tek seferlik koleksiyon ödülleri ----------
// track 'all': toplanan eşya çeşidi (698 tabandan) · track 'uniq': toplanan Eşsiz çeşidi (149 tabandan).
// Eşikler SAYIYA bağlıdır, belirli bir eşyaya değil; hiçbir ödül %100 tamamlamayı istemez. En yüksek 'all' eşiği (400) yalnız
// kademe eşyalarıyla (549 taban; her kademenin olağan ganimeti) aşılabilir; en yüksek 'uniq' eşiği (15) kaynağı arayüzde
// listelenen 126 Eşsiz'in küçük bir bölümüdür. Geçmiş kayıt adaleti: sayı kayıttaki koleksiyondan okunur, eşiği önceden geçmiş
// oyuncu ödülünü dilediği an (her eşik için bir kez) alır. Kayıt: p.collRew = { [id]: 1 }.
export const COLLECTION_REWARDS = [
  { id: 'a10',  track: 'all',  need: 10,  give: [{ t: 'akce', n: 500 }, { t: 'stone', g: 0, n: 2 }] },
  { id: 'a30',  track: 'all',  need: 30,  give: [{ t: 'yakut', n: 10 }, { t: 'stone', g: 1, n: 2 }] },
  { id: 'a75',  track: 'all',  need: 75,  give: [{ t: 'yakut', n: 20 }, { t: 'stone', g: 0, n: 10 }] } /* V7 F01: eski 100 toz */,
  { id: 'a150', track: 'all',  need: 150, give: [{ t: 'yakut', n: 30 }, { t: 'charm', n: 1 }] },
  { id: 'a250', track: 'all',  need: 250, give: [{ t: 'yakut', n: 40 }, { t: 'seal', n: 1 }] },
  { id: 'a400', track: 'all',  need: 400, give: [{ t: 'yakut', n: 60 }, { t: 'stone', g: 2, n: 1 }, { t: 'charm', n: 1 }] },
  { id: 'u1',   track: 'uniq', need: 1,   give: [{ t: 'yakut', n: 15 }] },
  { id: 'u5',   track: 'uniq', need: 5,   give: [{ t: 'yakut', n: 30 }, { t: 'charm', n: 1 }] },
  { id: 'u15',  track: 'uniq', need: 15,  give: [{ t: 'yakut', n: 50 }, { t: 'stone', g: 2, n: 1 }] },
];
export const collectionRewardOf = id => (typeof id === 'string' ? COLLECTION_REWARDS.find(R => R.id === id) : null) || null;
// Sayılar yalnız geçerli tabanlardan kurulur (mergeCollection bilinmeyen/sahte kaydı atar).
export function collectionCounts(p) {
  const items = mergeCollection(p).items;
  return { all: items.length, uniq: items.filter(([b]) => itemBase(b).unique).length };
}
export const collectionRewardGot = (p, id) => !!(p.collRew && Object.hasOwn(p.collRew, id) && p.collRew[id]);
// Alınabilir (eşiği geçilmiş, henüz alınmamış) ödül sayısı: arayüz rozeti
export function collectionRewardReady(p) {
  const c = collectionCounts(p);
  return COLLECTION_REWARDS.filter(R => c[R.track] >= R.need && !collectionRewardGot(p, R.id)).length;
}
