// Fikstür planlarındaki eşyaların (3 profil × 2 katman × 8 uzmanlık) bütün eşya değerlerinin seviye başına parmak izi (k_esya).
// İki kökün çıktısı karşılaştırılınca hangi Meydan seviyelerinin eşya değişikliğinden etkilenebileceği önceden görülür
// (kesin karar r28_actual / OLCUM çıktılarının bayt karşılaştırmasıdır). Kullanım (test/denge içinden):
//   node ../../tools/denge/esya_parmakizi.mjs <kök>   → {seviye: karma}
import {readFileSync} from 'node:fs';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';import {createHash} from 'node:crypto';
const root=resolve(process.argv[2]);const I=await import(pathToFileURL(resolve(root,'shared/items.js')));
const out={};
for(const pf of ['default','alt','offense']){const d=JSON.parse(readFileSync(resolve('evidence',`fixtures_${pf}.json`),'utf8'));
 for(const p of d.plans){const h=out[p.L]||=createHash('sha256');for(const x of p.items){const it={id:1,b:x.b,g:x.g,p:x.p};
  h.update(JSON.stringify([pf,p.stratum,p.path,x.slot,x.b,I.itemBase(x.b),I.itemStats(it),I.mainStats(it),I.refPrice(it),I.rqOf(it),I.weaponFx(it),I.subsOf(it),I.subsOf({...it,x:424242}),I.subsOf({...it,x:424243})]));}}}
console.log(JSON.stringify(Object.fromEntries(Object.entries(out).map(([L,h])=>[L,h.digest('hex').slice(0,16)]))));
