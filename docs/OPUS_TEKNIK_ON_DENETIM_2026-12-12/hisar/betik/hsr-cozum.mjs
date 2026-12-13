// HSR P8+: çözüm anında (resolveAt+5 ms) K klan × M üyenin hepsi aynı anda ilk isteğini yapar (hisar.view + clan.view + realm.view,
// iki sunucuya dağıtık). Her tekrar ayrı ortam. Denetim: tek sahip (en yüksek puan), tek sonuç (last.week=W), görünümlerde tek sahip,
// vergi korunumu (due+pool+hazine+realm = vergi), 5xx yok; conflict oranı kaydedilir. Kullanım: node hsr-cozum.mjs [mem|file|pg] [K] [M] [tekrar]
import { ortam, saat, hazir, kusatma, defter, kodlar, MIN } from './hsr-ortam.mjs';
import { hisarWin } from '../../oyun-son/shared/hisar.js';
import { weekKey } from '../../oyun-son/shared/content.js';
const [tur = 'mem', K = 3, M = 10, R = 3] = [process.argv[2], +(process.argv[3] || 3), +(process.argv[4] || 10), +(process.argv[5] || 3)];
const D = defter('HSR-C-' + tur, `../kanit/cozum_${tur}_${K}x${M}.json`);
const W = weekKey(Date.parse('2026-12-12T12:00:00+03:00')), WIN = hisarWin(W);
const must = (r, m) => { if (!r.j.ok) throw new Error(m + ' ' + JSON.stringify(r.j).slice(0, 200)); return r.j.result; };
let ihlal = 0; const sonuc = [];
for (let t = 0; t < R; t++) {
  const E = await ortam(tur);
  try {
    saat.T = WIN.start - 3600000; const kl = [];
    for (let c = 0; c < K; c++) { const L = await E.oyuncu(`C${t}k${c}`, { yama: hazir() }); const id = must(await L.act('clan.create', { name: `Coz${t}k${c}` }), 'c').id;
      const d = await E.st.get('clan', id); d.doc.lvl = 10; await E.st.commit([{ t: 'put', coll: 'clan', id, doc: d.doc, ver: d.ver, k1: 'sancak', n1: 1, n2: 0 }]);
      const all = [L]; for (let m = 1; m < M; m++) { const P = await E.oyuncu(`C${t}k${c}m${m}`, { yama: hazir() }); must(await P.act('clan.join', { id }), 'j'); all.push(P); } kl.push({ id, all }); }
    saat.T = WIN.start + MIN;
    for (const [c, k] of kl.entries()) for (let b = 0; b <= c; b++) { const kk = await kusatma(k.all[b]); await kk.bitir(); saat.T += 1000; }
    const sc = []; for (const k of kl) { const d = (await E.st.get('clan', k.id)).doc; sc.push(d.hisar?.week === W ? d.hisar.score : 0); }
    const best = Math.max(...sc), beklenen = sc.filter(x => x === best).length === 1 ? kl[sc.indexOf(best)].id : null;
    const vergi = 3 * 33333 + 1; for (let i = 0; i < 4; i++) await E.st.commit([{ t: 'put', coll: 'tax', id: 'ctx' + i, doc: { f: 'sancak', n: i < 3 ? 33333 : 1, at: WIN.end, src: 'hsr' }, ver: null, k1: 'sancak', n1: WIN.end + i }]);
    saat.T = WIN.resolveAt + 5; const c0 = E.say.conflict;
    const isler = []; let n = 0; for (const k of kl) for (const P of k.all) for (const tip of ['hisar.view', 'clan.view', 'realm.view']) isler.push({ P, tip, k: n++ });
    for (let i = isler.length - 1; i > 0; i--) { const j = (i * 7919 + t) % (i + 1); [isler[i], isler[j]] = [isler[j], isler[i]]; }
    const rs = await Promise.all(isler.map(x => x.P.act(x.tip, {}, x.k)));
    const h = (await E.st.get('hisar', 'sancak')).doc, rg = (await E.st.get('realm', 'sancak'))?.doc;
    let tre = 0; for (const k of kl) tre += (await E.st.get('clan', k.id)).doc.hq?.tre || 0;
    const due = Object.values(h.due || {}).reduce((a, b) => a + b, 0), toplam = due + h.pool + tre + (rg?.gold || 0);
    const gorus = [...new Set(rs.filter((r, i) => isler[i].tip === 'hisar.view' && r.j.ok).map(r => r.j.result.owner?.id || null))];
    const ok = h.owner?.id === beklenen && h.last?.week === W && h.week === W && toplam === vergi && rs.every(r => r.status < 500) && gorus.length === 1;
    if (!ok) ihlal++;
    const conf = rs.filter(r => r.j.code === 'conflict').length;
    sonuc.push({ t, puanlar: sc, sahip: h.owner?.id === beklenen ? 'beklenen' : h.owner?.id, lastWeek: h.last?.week, gorusSahip: gorus.length, toplam, vergi, istek: rs.length, kodlar: kodlar(rs), conflict: conf, conflictTip: Object.fromEntries(['hisar.view', 'clan.view', 'realm.view'].map(tp => [tp, rs.filter((r, i) => isler[i].tip === tp && r.j.code === 'conflict').length])) });
    console.log(JSON.stringify(sonuc.at(-1)));
  } catch (e) { ihlal++; sonuc.push({ t, HATA: String(e?.stack || e).slice(0, 300) }); console.log(e); }
  await E.kapat();
}
const top = sonuc.reduce((a, s) => a + (s.istek || 0), 0), conf = sonuc.reduce((a, s) => a + (s.conflict || 0), 0);
D.kayit(`P8+ çözüm anı ${K}x${M} oyuncu × 3 istek eşzamanlı, ${R} tekrar`, ihlal ? 'FAIL' : 'PASS', { ihlal, istek: top, conflict: conf, conflictOrani: +(conf / top).toFixed(3), sonuc });
process.exit(0);
