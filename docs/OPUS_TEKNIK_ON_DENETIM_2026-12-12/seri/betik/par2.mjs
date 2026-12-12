// SRI: iki sunucu (iki ayrı PgStore havuzu) aynı PG'ye — seri savaş/hızlı av/derinlik paralel tutarlılığı. Bellek kipinde tek depo iki sunucu.
//   cd sunucu && DATABASE_URL=... node ../_opus_denetim/betik/par2.mjs pg   |   node ../_opus_denetim/betik/par2.mjs
import { kur, saat } from '../../test/sunucu/guvenlik-yardim.mjs';
import { ZONES, stageDef } from '../../oyun-son/shared/zones.js';
import { botPlayer } from '../../oyun-son/shared/bots.js';
import { MemoryStore } from '../../oyun-son/shared/memstore.js';
const PG = process.argv[2] === 'pg';
let s1, s2;
if (PG) { const { PgStore } = await import('../../sunucu/store-pg.mjs'); s1 = await new PgStore(process.env.DATABASE_URL).init(); s2 = await new PgStore(process.env.DATABASE_URL).init(); } else { s1 = s2 = new MemoryStore(); }
const K1 = await kur({ store: s1, srv: { kor: true, proxy: true } }), K2 = await kur({ store: s2, srv: { kor: true, proxy: true } });
const not = (k, v) => console.log(k, JSON.stringify(v));
const hazir = (lvl, zMax, seed, extra) => p => { const b = botPlayer(seed, lvl, 1, p.faction); p.heroes = b.heroes; p.items = b.items; p.nextItem = b.nextItem;
  p.lvl = lvl; p.energy = 999; p.tut = p.tut || {}; p.tut.end = 'skip'; p.createdAt = saat.T - 30 * 86400000;
  for (const Z of ZONES) if (Z.id <= zMax) for (let n = 1; n <= 25; n++) { const id = `${Z.id}-${n}`; if (stageDef(id)) p.stages[id] = 3; } extra && extra(p); };
// aynı jetonla iki sunucuya istek
const iki = P => (k, type, a) => (k % 2 ? K2 : K1).call('/api/act', { type, ...a }, P.tok, P.hdr);
const ozet = k => ({ energy: k.energy, farmRuns: k.daily?.farmRuns, akce: k.akce, xp: k.xp, lvl: k.lvl, battles: k.stats?.battles, depth: k.depth, hav: k.hav, battle: !!k.battle, items: k.items.length });
const say = rs => { const o = {}; for (const r of rs) { const c = r.status >= 500 ? 'HTTP' + r.status : (r.j.code || 'ok'); o[c] = (o[c] || 0) + 1; } return o; };
try {
  // A) seri savaş ×30 (n=10) iki sunucuya bölünmüş
  { const P = await K1.oyuncu('p2sweep', { race: 'ocak', yama: hazir(60, 3, 31) }); const A = iki(P);
    const k0 = await K1.kayit(P.pid); const e = stageDef('3-24').energy;
    const rs = await Promise.all(Array.from({ length: 30 }, (_, k) => A(k, 'battle.sweep', { stage: '3-24', n: 10 })));
    const k1 = await K1.kayit(P.pid); const ok = rs.filter(r => r.j.ok); const runs = ok.reduce((a, r) => a + r.j.result.runs, 0);
    const akce = ok.reduce((a, r) => a + r.j.result.akce, 0), xp = ok.reduce((a, r) => a + r.j.result.xp, 0);
    not('A_sweep_2sunucu', { kodlar: say(rs), runs, enerji: [k0.energy, k1.energy], beklenen_enerji: k0.energy - runs * e, farm: [k0.daily?.farmRuns || 0, k1.daily?.farmRuns], akce_fark: k1.akce - k0.akce, yanit_akce: akce, battles_fark: k1.stats.battles - k0.stats.battles, items: [k0.items.length, k1.items.length], yanit_esya: ok.reduce((a, r) => a + r.j.result.loot.filter(l => l.t === 'item').length, 0) }); }
  // B) hızlı av ×30 iki sunucuda (güçlü kahraman: yalnız bir zafer + bekleme beklenir)
  { const P = await K1.oyuncu('p2quick', { race: 'sancak', yama: hazir(60, 3, 32) }); const A = iki(P);
    const k0 = await K1.kayit(P.pid);
    const rs = await Promise.all(Array.from({ length: 30 }, (_, k) => A(k, 'quick.run', {})));
    const k1 = await K1.kayit(P.pid);
    not('B_quickrun_2sunucu', { kodlar: say(rs), zafer: rs.filter(r => r.j.ok && r.j.result.win).length, yenilgi: rs.filter(r => r.j.ok && !r.j.result.win).length, enerji: [k0.energy, k1.energy], harcanan: k0.energy - k1.energy, asama_enerji: stageDef(rs.find(r => r.j.ok)?.j.result.stage || '4-1')?.energy, hav: k1.hav, battles_fark: k1.stats.battles - k0.stats.battles }); }
  // C) derinlik serisi ×20 iki sunucu
  { const P = await K1.oyuncu('p2depth', { race: 'ocak', yama: hazir(65, 4, 33, p => { p.depth = 0; p.depthPrev = 40; }) }); const A = iki(P);
    const k0 = await K1.kayit(P.pid);
    const rs = await Promise.all(Array.from({ length: 20 }, (_, k) => A(k, 'depth.sweep', { n: 10 })));
    const k1 = await K1.kayit(P.pid); const runs = rs.filter(r => r.j.ok).reduce((a, r) => a + r.j.result.runs, 0);
    not('C_depth_2sunucu', { kodlar: say(rs), runs, depth: [k0.depth, k1.depth], depthPrev: k1.depthPrev, enerji: [k0.energy, k1.energy], harcanan: k0.energy - k1.energy, beklenen: runs * 8, farm: k1.daily?.farmRuns }); }
  // D) seri savaş ile battle.start/abandon yarışı (savaş açıkken seri olmamalı)
  { const P = await K1.oyuncu('p2karis', { race: 'sancak', yama: hazir(60, 3, 34) }); const A = iki(P);
    const k0 = await K1.kayit(P.pid);
    const rs = await Promise.all([...Array.from({ length: 10 }, (_, k) => A(k, 'battle.sweep', { stage: '3-24', n: 10 })), ...Array.from({ length: 10 }, (_, k) => A(k, 'battle.start', { mode: 'stage', stage: '3-23' })), ...Array.from({ length: 10 }, (_, k) => A(k, 'depth.sweep', { n: 1 }))]);
    const k1 = await K1.kayit(P.pid);
    not('D_karisik_2sunucu', { kodlar: say(rs), sweep_runs: rs.slice(0, 10).filter(r => r.j.ok).reduce((a, r) => a + r.j.result.runs, 0), start_ok: rs.slice(10, 20).filter(r => r.j.ok).length, enerji: [k0.energy, k1.energy], son: ozet(k1) }); }
} catch (e) { console.error('HATA', e); process.exitCode = 1; }
finally { await K1.close(); await K2.close(); if (PG) { await s1.close?.(); await s2.close?.(); } }
