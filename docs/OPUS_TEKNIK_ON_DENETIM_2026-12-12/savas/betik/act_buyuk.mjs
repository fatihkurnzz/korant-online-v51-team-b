// SAV denetimi: Anıt savaşında hamle kaydı dolduğunda (sınır turnCap 100000 + 8) tek battle.act / ping isteğinin maliyeti.
// Kayıt yaması yalnız ön koşul: acts/nz dizilerini HTTP ile ulaşılabilir uzunluğa (N) doldurur (saldırgan bunu ~N istekle yapar).
//   cd sunucu && node ../_opus_denetim/betik/act_buyuk.mjs [pg]
import { kur, saat } from '../../test/sunucu/guvenlik-yardim.mjs';
import { botPlayer } from '../../oyun-son/shared/bots.js';
import { heroUnit } from '../../oyun-son/shared/hero.js';
const PG = process.argv[2] === 'pg'; let store;
if (PG) { const { PgStore } = await import('../../sunucu/store-pg.mjs'); store = await new PgStore(process.env.DATABASE_URL).init(); }
const K = await kur({ store, srv: { kor: true, proxy: true } }); const out = [];
try {
  const P = await K.oyuncu('buyuk' + (PG ? 'pg' : 'mem') + Date.now() % 10000, { yama: p => { p.lvl = 40; p.energy = 999; p.tut.end = 'skip'; } });
  const b = (await P.act('battle.start', { mode: 'anit' })).j.result.battle;
  for (const N of [0, 10000, 50000, 100000]) {
    await P.yama(p => { const a = p.battle.acts, z = p.battle.nz; while (a.length < N) { a.push(['x']); z.push(4000000000); } });
    const ms = []; let bayt = 0, code;
    for (let k = 0; k < 5; k++) { const i = (await P.kayit()).battle.acts.length; const t0 = performance.now(); const r = await P.act('battle.act', { id: b.id, i, c: ['x'] }); ms.push(performance.now() - t0); bayt = JSON.stringify(r.j).length; code = r.j.code || 'ok'; }
    const t1 = performance.now(); const pg = await P.act('ping'); const pingMs = performance.now() - t1;
    out.push({ N, act_ms_medyan: +ms.sort((x, y) => x - y)[2].toFixed(1), act_ms_max: +ms[4].toFixed(1), yanit_bayt: bayt, code, ping_ms: +pingMs.toFixed(1), ping_bayt: JSON.stringify(pg.j).length });
    console.log(JSON.stringify(out.at(-1)));
  }
  const t2 = performance.now(); const f = await P.act('battle.finish', { id: b.id }); out.push({ finish_code: f.j.code, finish_ms: +(performance.now() - t2).toFixed(1) });
} finally { await K.close(); if (store?.close) await store.close(); }
console.log(JSON.stringify({ depo: PG ? 'pg' : 'bellek', out }));
