// SRI: seri savaş CPU süresi — güçlü kahraman (botPlayer q=1 kahraman+eşya kopyası; yalnız ön koşul) ile uzun/kazanılan savaşlar.
//   cd sunucu && node ../_opus_denetim/betik/seri_cpu.mjs [pg]
import { kur, saat } from '../../test/sunucu/guvenlik-yardim.mjs';
import { ZONES, stageDef } from '../../oyun-son/shared/zones.js';
import { botPlayer } from '../../oyun-son/shared/bots.js';
const PG = process.argv[2] === 'pg';
let store; if (PG) { const { PgStore } = await import('../../sunucu/store-pg.mjs'); store = await new PgStore(process.env.DATABASE_URL).init(); }
const K = await kur({ store, srv: { kor: true, proxy: true } });
const not = (k, v) => console.log(k, JSON.stringify(v));
const hazir = (lvl, zMax, seed, q, extra) => p => { const b = botPlayer(seed, lvl, q, p.faction); p.heroes = b.heroes; p.items = b.items; p.nextItem = b.nextItem;
  p.lvl = lvl; p.energy = 999; p.tut = p.tut || {}; p.tut.end = 'skip'; p.createdAt = saat.T - 30 * 86400000;
  for (const Z of ZONES) if (Z.id <= zMax) for (let n = 1; n <= 25; n++) { const id = `${Z.id}-${n}`; if (stageDef(id)) p.stages[id] = 3; } extra && extra(p); };
const zaman = async f => { const t = process.hrtime.bigint(), c = process.cpuUsage(); const r = await f(); const u = process.cpuUsage(c); return [r, Number(process.hrtime.bigint() - t) / 1e6, (u.user + u.system) / 1000]; };
try {
  const olc = {};
  for (const [ad, lvl, z, st, seed, q] of [['z1_40_q1', 40, 1, '1-24', 11, 1], ['z2_40_q1', 40, 2, '2-24', 12, 1], ['z3_60_q1', 60, 3, '3-24', 13, 1], ['z4_65_q1', 65, 4, '4-24', 14, 1], ['z4_65_q07', 65, 4, '4-24', 15, 0.7], ['z2_65_q1', 65, 2, '2-24', 16, 1]]) {
    const P = await K.oyuncu('c' + ad.replace(/_/g, ''), { yama: hazir(lvl, z, seed, q) });
    const [r, ms, cpu] = await zaman(() => P.act('battle.sweep', { stage: st, n: 10 }));
    const qi = []; let qr; for (let i = 0; i < 5; i++) { const x = await zaman(() => P.act('quick.info', {})); qi.push(Math.round(x[1])); qr = x[0]; }
    olc[ad] = { sweep_ms: Math.round(ms), sweep_cpu_ms: Math.round(cpu), runs: r.j.result?.runs, wins: r.j.result?.wins, code: r.j.code, quickinfo_ms: qi, qi_hedef: qr.j.result?.stage, qi_ok: qr.j.result?.ok, qi_why: qr.j.result?.why };
    if (qr.j.result?.ok) { const [q2, ms2] = await zaman(() => P.act('quick.run', {})); olc[ad].quickrun_ms = Math.round(ms2); olc[ad].quickrun_win = q2.j.result?.win; olc[ad].quickrun_code = q2.j.code;
      const [q3] = await zaman(() => P.act('quick.run', {})); olc[ad].quickrun_2 = q3.j.code; }
  }
  for (const [ad, lvl, d, dp, seed] of [['depth65_0_64', 65, 0, 64, 21], ['depth65_40_64', 65, 40, 64, 22]]) {
    const D = await K.oyuncu('c' + ad.replace(/_/g, ''), { yama: hazir(lvl, 4, seed, 1, p => { p.depth = d; p.depthPrev = dp; }) });
    const [dr, dms, cpu] = await zaman(() => D.act('depth.sweep', { n: 10 }));
    olc[ad] = { ms: Math.round(dms), cpu_ms: Math.round(cpu), runs: dr.j.result?.runs, wins: dr.j.result?.wins, code: dr.j.code, floor: dr.j.result?.floor };
  }
  // quick.info 50 ardışık (en yavaş yapılandırmada) toplam CPU
  const best = Object.entries(olc).filter(([, v]) => v.quickinfo_ms).sort((a, b) => Math.max(...b[1].quickinfo_ms) - Math.max(...a[1].quickinfo_ms))[0];
  not('cpu', olc); not('qi_en_yavas', best?.[0]);
} catch (e) { console.error('HATA', e); process.exitCode = 1; }
finally { await K.close(); if (store?.close) await store.close(); }
