// Genel sohbet çekişmesi: iki sunucu örneği aynı PostgreSQL'de; kanal dolu (60) iken N oyuncu aynı anda yazar.
import { kur, saat, paralel } from '../test/sunucu/guvenlik-yardim.mjs';
import { PgStore } from '../sunucu/store-pg.mjs';
import { createServer } from '../sunucu/sunucu.mjs';
const N = +(process.argv[2] || 30), url = process.env.DATABASE_URL;
const st = await new PgStore(url).init();
await st.pool.query('TRUNCATE dd_players, dd_docs RESTART IDENTITY');
const A = await kur({ store: st, srv: { proxy: true } });
const st2 = await new PgStore(url).init();
const S2 = createServer(st2, { bots: false, static: false, sweepMs: 0, build: 'g1', now: () => saat.T, apiRps: 0 });
const port2 = await new Promise(ok => S2.listen(0, '127.0.0.1', () => ok(S2.address().port)));
const P = [];
for (let i = 0; i < N; i++) P.push(await A.oyuncu('Yazar' + String.fromCharCode(97 + (i % 26)) + String.fromCharCode(97 + Math.floor(i / 26)), { yama: s => { s.lvl = 30; s.createdAt = saat.T - 30 * 864e5; } }));
// kanalı doldur
for (let k = 0; k < 62; k++) { saat.T += 2000; const r = await P[k % N].act('chat.send', { ch: 'g', text: 'dolgu ' + k }); if (!r.j.ok && k < 3) console.error('dolgu', r.j); }
const sonuc = [];
for (let tur = 0; tur < 5; tur++) {
  saat.T += 5000;
  const rs = await paralel(N, k => k % 2 ? fetch(`http://127.0.0.1:${port2}/api/act`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + P[k].tok, ...P[k].hdr }, body: JSON.stringify({ type: 'chat.send', ch: 'g', text: 'ayni an ' + tur + ' ' + k }) }).then(async r => ({ status: r.status, j: await r.json() })) : P[k].act('chat.send', { ch: 'g', text: 'ayni an ' + tur + ' ' + k }));
  const ok = rs.filter(r => r.j.ok).length, kod = {}; for (const r of rs) if (!r.j.ok) kod[r.j.code] = (kod[r.j.code] || 0) + 1;
  sonuc.push({ tur, N, ok, red: kod });
}
const kalan = (await st.pool.query("SELECT count(*)::int n FROM dd_docs WHERE coll='chat' AND k1='g'")).rows[0].n;
console.log(JSON.stringify({ sonuc, kanal_kalan: kalan }, null, 1));
await A.close(); S2.close(); await st.close(); await st2.close();
