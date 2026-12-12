// EKO-02 ölçümü: 8 klan üyesi × 4 eşzamanlı bağış (iki sunucu) → korunum + 'conflict' oranı. node ... <mem|pg>
import { ortam, paralel, oklar, kodlar, zengin } from './ortam.mjs';
const E = await ortam(process.argv[2] || 'pg');
try {
  const U = []; for (let i = 0; i < 8; i++) U.push(await E.oyuncu('ck' + i, { yama: zengin() }));
  const cid = (await U[0].act('clan.create', { name: 'Cekisme' })).j.result.id; await U[0].act('clan.settings', { open: true });
  for (const u of U.slice(1)) { const r = await u.act('clan.join', { id: cid }); if (!r.j.ok) throw new Error(JSON.stringify(r.j)); }
  for (let tur = 0; tur < 3; tur++) {
    const t0 = (await E.st.get('clan', cid)).doc.hq?.tre || 0;
    const rs = await paralel(32, k => U[k % 8].act('clan.donate', { n: 1000 }, k));
    const t1 = (await E.st.get('clan', cid)).doc.hq.tre;
    console.log(JSON.stringify({ tur, istek: 32, ok: oklar(rs).length, hazineArtis: t1 - t0, korunum: t1 - t0 === oklar(rs).length * 1000, kodlar: kodlar(rs) }));
  }
} finally { await E.kapat(); }
