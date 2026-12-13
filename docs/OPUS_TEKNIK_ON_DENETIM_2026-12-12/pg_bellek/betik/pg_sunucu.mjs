// PG deposuyla sunucu (ayrı süreç): her 30 sn gc sonrası bellek + PG havuz durumu + dd_docs satır sayısı → CSV
import { createServer } from '../../sunucu/sunucu.mjs';
import { PgStore } from '../../sunucu/store-pg.mjs';
import fs from 'node:fs';
const out = process.argv[2], port = +(process.argv[3] || 8871);
const st = await new PgStore(process.env.DATABASE_URL).init();
await st.pool.query('TRUNCATE dd_players, dd_docs RESTART IDENTITY');
const S = createServer(st, { bots: true, static: false, sweepMs: 30000, build: 'pgb', apiRps: 0, proxy: true });
S.listen(port, '127.0.0.1', () => console.log('PORT ' + port));
fs.writeFileSync(out, 't_sn,heap_mb,rss_mb,ext_mb,pool_total,pool_idle,pool_wait,docs,players\n');
const t0 = Date.now();
setInterval(async () => { global.gc?.(); global.gc?.(); const m = process.memoryUsage();
  const d = (await st.pool.query('SELECT count(*)::int n FROM dd_docs')).rows[0].n, pl = await st.count();
  fs.appendFileSync(out, [((Date.now() - t0) / 1000).toFixed(0), (m.heapUsed / 1048576).toFixed(1), (m.rss / 1048576).toFixed(1), (m.external / 1048576).toFixed(1), st.pool.totalCount, st.pool.idleCount, st.pool.waitingCount, d, pl].join(',') + '\n'); }, 30000);
process.on('SIGTERM', async () => { S.close(); await st.close(); process.exit(0); });
