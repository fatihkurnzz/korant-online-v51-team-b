// Sık açılan görünüm işlemleri: N farklı oyuncu aynı anda (iki sunucu örneği, tek PostgreSQL, yapay dünya AÇIK = sunucu varsayılanı).
import { kur, saat, paralel } from '../test/sunucu/guvenlik-yardim.mjs';
import { PgStore } from '../sunucu/store-pg.mjs';
import { createServer } from '../sunucu/sunucu.mjs';
const N = +(process.argv[2] || 20), url = process.env.DATABASE_URL;
const st = await new PgStore(url).init();
await st.pool.query('TRUNCATE dd_players, dd_docs RESTART IDENTITY');
const A = await kur({ store: st, srv: { proxy: true, bots: true } });
const st2 = await new PgStore(url).init();
const S2 = createServer(st2, { bots: true, static: false, sweepMs: 0, build: 'g1', now: () => saat.T, apiRps: 0 });
const port2 = await new Promise(ok => S2.listen(0, '127.0.0.1', () => ok(S2.address().port)));
const P = [];
for (let i = 0; i < N; i++) P.push(await A.oyuncu('Gor' + String.fromCharCode(97 + (i % 26)) + String.fromCharCode(97 + Math.floor(i / 26)) + 'x', { race: i % 2 ? 'ocak' : 'sancak', yama: s => { s.lvl = 45; s.createdAt = saat.T - 30 * 864e5; s.akce = 1e6; } }));
const send = (k, type, a = {}) => (k % 2 ? fetch(`http://127.0.0.1:${port2}/api/act`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + P[k].tok, ...P[k].hdr }, body: JSON.stringify({ type, ...a }) }).then(async r => ({ status: r.status, j: await r.json() })) : P[k].act(type, a));
const types = ['ping', 'market.list', 'arena.list', 'rank.top', 'clan.top', 'chat.peek', 'chat.list', 'nobet.view', 'baskin.view', 'zafer.view', 'season.view', 'realm.view', 'war.view', 'hisar.view', 'akin.view', 'monument.view', 'notif.peek', 'mail.list', 'quick.info', 'siege.top', 'ann.feed'];
const out = {};
for (const type of types) for (const faz of ['soguk', 'sicak']) {
  saat.T += faz === 'soguk' ? 11 * 60000 : 3000; // soğuk: önbellek/süreli belgeler yenilenir
  const rs = await paralel(N, k => send(k, type, type === 'chat.list' ? { ch: 'g' } : {}));
  const kod = {}; for (const r of rs) if (!r.j.ok) kod[r.j.code] = (kod[r.j.code] || 0) + 1;
  out[type + ':' + faz] = { ok: rs.filter(r => r.j.ok).length, red: kod, http500: rs.filter(r => r.status === 500).length };
}
console.log(JSON.stringify({ N, out }, null, 1));
await A.close(); S2.close(); await st.close(); await st2.close();
