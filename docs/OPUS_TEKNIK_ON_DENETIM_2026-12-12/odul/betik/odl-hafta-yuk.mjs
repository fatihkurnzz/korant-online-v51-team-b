// ODL-01: hafta dönümünde (vergi payı YOK) her oyuncunun ilk isteği → nufus `w<W>:<ırk>` sayacı (ve gerekirse realm) sıcak belge.
// node _opus_denetim/betik/odl-hafta-yuk.mjs <mem|pg> [oyuncu=40]
import { ortam, paralel, kodlar, zengin, saat, DAY } from './ortam.mjs';
import { weekKey } from '../../oyun-son/shared/content.js';
const tur = process.argv[2] || 'mem', N = +(process.argv[3] || 40);
const E = await ortam(tur);
{ const r = await E.st.get('nufus', 'reg:ocak'); await E.st.commit([{ t: 'put', coll: 'nufus', id: 'reg:ocak', doc: { n: 100000 }, ver: r ? r.ver : null }]); }
const P = []; for (let i = 0; i < N; i++) P.push(await E.oyuncu('hy' + i, { yama: zengin({ lvl: 25 }) }));
for (const p of P) await p.act('ping', {}, 0);
const W0 = weekKey(saat.T);
saat.T = ((W0 + 1) * 7 - 3) * DAY - 3 * 3600000 + 1000;
let bekleyen = P.map((_, i) => i), dalga = 0;
const sayac0 = (await E.st.get('nufus', `w${W0 + 1}:sancak`))?.doc?.n || 0;
while (bekleyen.length && dalga < 10) {
  dalga++;
  const rs = await paralel(bekleyen.length, k => P[bekleyen[k]].act('ping', {}, k));
  console.log(`[${tur}] dalga ${dalga}: istek ${bekleyen.length} → ${JSON.stringify(kodlar(rs))}`);
  bekleyen = bekleyen.filter((_, k) => !rs[k].j.ok);
}
const sayac = (await E.st.get('nufus', `w${W0 + 1}:sancak`))?.doc?.n || 0;
const realm = (await E.st.get('realm', 'sancak'))?.doc;
console.log(`[${tur}] SONUÇ: ${N} oyuncu, ${dalga} dalgada bitti, hâlâ başarısız ${bekleyen.length}; haftalık etkin sayaç ${sayac0}→${sayac} (beklenen ${N}); realm.week=${realm?.week} (beklenen ${W0 + 1}); 500/console.error=${E.hatalar.length}`);
await E.kapat();
