// HSR P10: kuşatma tablosu (standings) ırkın klanlarını GÜCE göre ilk 200 ile sınırlar (hisarops.js standings → query limit 200).
// 200 güçlü klan (depo yamasıyla, ön koşul; hisar puanı 100) + gerçek, zayıf klan X (gerçek pencere savaşı, ~1600 puan).
// Beklenen: en yüksek hisar puanlı X sahip olur. Kullanım: node hsr-ilk200.mjs [mem|pg]
import { ortam, saat, hazir, kusatma, defter, MIN } from './hsr-ortam.mjs';
import { hisarWin } from '../../oyun-son/shared/hisar.js';
import { weekKey } from '../../oyun-son/shared/content.js';
const tur = process.argv[2] || 'mem', NK = +(process.argv[3] || 200), GS = +(process.argv[4] ?? 100);
const D = defter('HSR-T-' + tur, `../kanit/ilk200_${tur}_${NK}_${GS}.json`);
const W = weekKey(Date.parse('2026-12-12T12:00:00+03:00')), WIN = hisarWin(W);
const must = (r, m) => { if (!r.j.ok) throw new Error(m + ' ' + JSON.stringify(r.j).slice(0, 200)); return r.j.result; };
const E = await ortam(tur);
try {
  saat.T = WIN.start - 3600000;
  const R = await E.oyuncu('Zayif', { yama: hazir(45, 0.6) }); const id = must(await R.act('clan.create', { name: 'ZayifKl' }), 'c').id;
  const V = await E.oyuncu('Bakan', { yama: hazir() }); const vid = must(await V.act('clan.create', { name: 'BakanKl' }), 'c2').id;
  const ops = [];
  for (let i = 0; i < NK; i++) { const cid = 'hsrg-' + i, power = 900000 + i;
    ops.push({ t: 'put', coll: 'clan', id: cid, ver: null, k1: 'sancak', n1: power, n2: 0, doc: { name: 'Guc' + i, faction: 'sancak', leader: 'g' + i, members: [{ id: 'g' + i, name: 'G' + i, lvl: 65, power, rank: 'reis', joined: saat.T, seen: saat.T, don: 0, dmg: 0 }], day: 0, dmg: 0, siege: { week: W, score: 0 }, created: saat.T, lvl: 5, hisar: { week: W, score: GS } } });
    if (ops.length >= 50) { if (!(await E.st.commit(ops.splice(0)))) throw new Error('yama'); } }
  if (ops.length && !(await E.st.commit(ops.splice(0)))) throw new Error('yama');
  saat.T = WIN.start + MIN; const k = await kusatma(R); const f = await k.bitir();
  const myScore = (await E.st.get('clan', id)).doc.hisar?.score;
  saat.T = WIN.end + MIN; const live = must(await R.act('hisar.view'), 'live');
  saat.T = WIN.resolveAt + 1; const v = must(await V.act('hisar.view'), 'v');
  const h = (await E.st.get('hisar', 'sancak')).doc;
  const myPower = (await E.st.get('clan', id)).doc.members[0].power;
  D.kayit(`P10 kuşatma tablosu güce göre ilk 200 klan (${NK} güçlü klan, hisar puanı ${GS} + zayıf ama en yüksek puanlı klan)`, h.owner?.id === id ? 'PASS' : 'FAIL', { gucluKlan: NK, zayifKlanGuc: myPower, zayifKlanHisar: myScore, finish: f.kod, canliTablodaZayif: (live.live || []).some(r => r.mine), canliIlk: live.live?.[0], sahip: h.owner && { id: h.owner.id, name: h.owner.name }, beklenenSahip: id, lastTopIlk: h.last?.top?.[0], lastTopZayifVar: h.last?.top.some(t => t.id === id) });
} catch (e) { D.kayit('BETIK', 'HATA', String(e?.stack || e).slice(0, 400)); }
await E.kapat(); process.exit(0);
