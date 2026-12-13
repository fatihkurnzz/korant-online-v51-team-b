// HSR P7b: çözüm anı sınır yarışı YAPAY GECİKMESİZ. Her tekrar ayrı ortam: B klanının pencere savaşının finish'i now=resolveAt-1 ile
// gönderilir; d ms sonra saat resolveAt+1'e alınır ve üçüncü klandan hisar.view (öbür sunucu) gönderilir. Finish'in doğal işlem süresi
// (yeniden oynatma + depo) içinde settle commit olursa B'nin puanı sonuca girmez. Ayrıca finish süresi ölçülür.
// Kullanım: node hsr-sinir.mjs [mem|file|pg] [tekrar]
import { ortam, saat, hazir, kusatma, defter, MIN } from './hsr-ortam.mjs';
import { hisarWin } from '../../oyun-son/shared/hisar.js';
import { weekKey } from '../../oyun-son/shared/content.js';
import fs from 'node:fs';
const tur = process.argv[2] || 'mem', N = +(process.argv[3] || 10);
const D = defter('HSR-S-' + tur, `../kanit/sinir_${tur}.json`);
const W = weekKey(Date.parse('2026-12-12T12:00:00+03:00')), WIN = hisarWin(W);
const must = (r, m) => { if (!r.j.ok) throw new Error(m + ' ' + JSON.stringify(r.j).slice(0, 200)); return r.j.result; };
const sonuc = []; let kayipN = 0;
for (let t = 0; t < N; t++) {
  const E = await ortam(tur);
  try {
    saat.T = WIN.start - 3600000;
    const mk = async ad => { const R = await E.oyuncu(ad, { race: 'ocak', yama: hazir() }); const id = must(await R.act('clan.create', { name: ad + 'Kl' }), 'c').id; return { R, id }; };
    const A = await mk('Sa' + t), B = await mk('Sb' + t), Z = await mk('Sz' + t);
    saat.T = WIN.start + MIN; { const k = await kusatma(A.R); await k.bitir(); }
    saat.T = WIN.end - 1000; const kl = await kusatma(B.R, { k: 0 });
    saat.T = Math.max(WIN.resolveAt - 1, kl.taban);
    const d = t % 5; // 0..4 ms
    const t0 = Date.now(); const pF = B.R.act('battle.finish', { id: kl.b.id }, 0).then(r => (r.ms = Date.now() - t0, r));
    await new Promise(r => setTimeout(r, d)); saat.T = WIN.resolveAt + 1;
    const pV = Z.R.act('hisar.view', {}, 1);
    const [f, v] = await Promise.all([pF, pV]);
    const h = (await E.st.get('hisar', 'ocak')).doc, bS = (await E.st.get('clan', B.id)).doc.hisar;
    const lastB = h.last?.top.find(x => x.id === B.id)?.score ?? 0, sonB = bS?.week === W ? bS.score : 0;
    const kayip = sonB - lastB; if (kayip > 0) kayipN++;
    sonuc.push({ t, d, finishMs: f.ms, finish: f.j.ok ? f.j.result.score : f.j.code, view: v.j.ok ? 'ok' : v.j.code, turns: kl.turns, lastB, sonB, kayip });
    console.log(JSON.stringify(sonuc.at(-1)));
  } catch (e) { sonuc.push({ t, HATA: String(e?.stack || e).slice(0, 300) }); console.log('HATA', e); }
  await E.kapat();
}
const ms = sonuc.filter(x => x.finishMs).map(x => x.finishMs).sort((a, b) => a - b);
D.kayit('P7b çözüm anı sınırı (yapay gecikmesiz)', kayipN ? 'FAIL' : 'PASS', { N, kayipN, finishMs: { min: ms[0], med: ms[ms.length >> 1], max: ms.at(-1) } });
fs.writeFileSync(`../kanit/sinir_${tur}_ham.json`, JSON.stringify(sonuc, null, 1));
process.exit(0);
