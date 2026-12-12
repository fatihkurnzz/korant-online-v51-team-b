// MYD-S1 ek doğrulama (salt-okur, PG): döküm = oyuncu kayıtlarındaki kapanış puanından kurulan sıralama, CEK (pid 122) hariç tutulursa birebir mi?
import pg from '../../sunucu/node_modules/pg/lib/index.js';
const c = new pg.Client(process.env.DATABASE_URL); await c.connect();
const snaps = (await c.query("SELECT id, doc FROM dd_docs WHERE coll='pvps' ORDER BY id")).rows.map(r => ({ id: r.id, top: JSON.parse(r.doc).top }));
const sn = +snaps[0].id, top = snaps[0].top;
const pl = (await c.query('SELECT id, state FROM dd_players WHERE id <= 124')).rows.map(r => { const s = JSON.parse(r.state); const h = (s.arena.hist || []).find(x => x.sn === sn); return { id: String(r.id), r: h?.r ?? null, g: h ? h.w + h.l : null }; });
const bek = (haric) => pl.filter(x => x.r !== null && x.g >= 10 && x.id !== '124' && !haric.includes(x.id)).sort((a, b) => b.r - a.r || (a.id < b.id ? -1 : 1)).slice(0, 100);
const fark = h => { const b = bek(h); let n = 0; for (let k = 0; k < 100; k++) if (b[k]?.id !== top[k]?.id || b[k]?.r !== top[k]?.rating) n++; return n; };
console.log(JSON.stringify({ pvps: snaps.map(s => [s.id, s.top.length]), farkTumu: fark([]), farkCEKharic: fark(['122']), botKimlikDokumde: top.filter(x => !/^\d+$/.test(x.id)).length }));
await c.end();
