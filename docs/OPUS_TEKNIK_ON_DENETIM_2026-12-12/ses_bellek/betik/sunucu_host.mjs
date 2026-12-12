// Sunucuyu aynı süreçte başlatır (sunucu.mjs'e dokunmaz) ve gc sonrası bellek örnekler. node --expose-gc sunucu_host.mjs <port> <dosya> <csv>
import fs from 'node:fs';
const [port, dosya, csv] = process.argv.slice(2);
process.env.DD_PROXY = '1';
const { makeStore, createServer } = await import(process.env.KOK + '/sunucu/sunucu.mjs');
const store = await makeStore({ file: dosya });
const s = createServer(store);
s.listen(+port, '127.0.0.1', () => console.log('host hazır', port));
fs.writeFileSync(csv, 'ts_ms,heapUsed,rss,external,arrayBuffers,heapTotal\n');
const ornek = (gc) => { if (gc) global.gc(); const m = process.memoryUsage(); fs.appendFileSync(csv, [Date.now(), m.heapUsed, m.rss, m.external, m.arrayBuffers, m.heapTotal].join(',') + '\n'); };
setInterval(() => ornek(true), 5000).unref?.();
process.stdin.resume();
process.on('SIGTERM', () => { ornek(true); process.exit(0); });
