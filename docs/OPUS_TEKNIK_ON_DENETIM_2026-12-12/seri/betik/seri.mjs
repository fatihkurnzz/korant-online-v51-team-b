// SRI denetimi (1): seri/otomatik savaş yolları — battle.sweep, depth.sweep, quick.run, quick.info — gerçek HTTP.
//   cd sunucu && node ../_opus_denetim/betik/seri.mjs [pg]
// Kayıt yaması yalnız ön koşul (seviye, yıldız, enerji, depthPrev); saldırının kendisi HTTP'den.
import { kur, paralel, oklar, saat } from '../../test/sunucu/guvenlik-yardim.mjs';
import { ZONES, stageDef } from '../../oyun-son/shared/zones.js';
const PG = process.argv[2] === 'pg';
let store;
if (PG) { const { PgStore } = await import('../../sunucu/store-pg.mjs'); store = await new PgStore(process.env.DATABASE_URL).init(); }
const K = await kur({ store, srv: { kor: true, proxy: true } });
const not = (k, v) => console.log(k, JSON.stringify(v));
const yildiz = (zMax, val = 3) => p => { for (const Z of ZONES) if (Z.id <= zMax) for (let n = 1; n <= 25; n++) { const id = `${Z.id}-${n}`; if (stageDef(id)) p.stages[id] = val; } };
const hazir = (lvl, zMax, extra) => p => { p.lvl = lvl; p.energy = 999; p.tut = p.tut || {}; p.tut.end = 'skip'; p.createdAt = saat.T - 30 * 86400000; yildiz(zMax)(p); extra && extra(p); };
const zaman = async f => { const t = process.hrtime.bigint(); const r = await f(); return [r, Number(process.hrtime.bigint() - t) / 1e6]; };
const ozet = k => ({ energy: k.energy, farmRuns: k.daily?.farmRuns, akce: k.akce, xp: k.xp, lvl: k.lvl, battles: k.stats?.battles, depth: k.depth, depthPrev: k.depthPrev, hav: k.hav, battle: !!k.battle });
try {
  // ---------- 1) battle.sweep girdi doğrulama ----------
  { const P = await K.oyuncu('swgirdi', { yama: hazir(40, 1) });
    const sonuc = {};
    for (const [ad, a] of [['n0', { n: 0 }], ['nNeg', { n: -1 }], ['nKesir', { n: 1.5 }], ['n11', { n: 11 }], ['nDev', { n: 1e9 }], ['nStr', { n: '5' }], ['nNull', { n: null }], ['nDizi', { n: [5] }], ['nObj', { n: { valueOf: 5 } }], ['nInf', { n: 'Infinity' }], ['nNaN', { n: 'NaN' }]]) {
      const r = await P.act('battle.sweep', { stage: '1-2', ...a }); sonuc[ad] = r.j.ok ? 'ok runs=' + r.j.result.runs : r.j.code; }
    // aşama doğrulama
    await P.yama(p => { p.stages['1-3'] = 2; delete p.stages['1-24']; });
    for (const [ad, a] of [['boss_3yildiz', { stage: '1-25' }], ['kaptan', { stage: '1-5' }], ['yildiz2', { stage: '1-3' }], ['gecilmemis', { stage: '2-3' }], ['proto', { stage: '__proto__' }], ['ctor', { stage: 'constructor' }], ['tierNeg', { stage: '1-2', tier: -1 }], ['tier9', { stage: '1-2', tier: 9 }], ['tierStr', { stage: '1-2', tier: '1' }], ['tier2_lvl40', { stage: '1-2', tier: 2 }], ['stageObj', { stage: { id: '1-2' } }], ['stageDizi', { stage: ['1-2'] }]]) {
      const r = await P.act('battle.sweep', { n: 1, ...a }); sonuc[ad] = r.j.ok ? 'ok runs=' + r.j.result.runs + ' wins=' + r.j.result.wins : r.j.code; }
    const k = await P.kayit(); sonuc.def_1_5 = stageDef('1-5')?.kind; sonuc.def_1_25 = stageDef('1-25')?.kind;
    // savaş açıkken sweep
    const s = await P.act('battle.start', { mode: 'stage', stage: '1-1' }); const r2 = await P.act('battle.sweep', { stage: '1-2', n: 1 }); sonuc.savasta = r2.j.code; await P.act('battle.abandon', { id: s.j.result.battle.id });
    not('1_sweep_girdi', { ...sonuc, kayit: ozet(k) }); }
  // ---------- 2) Paralel battle.sweep ×30 (n=10): enerji / günlük sefer tavanı / ödül tutarlılığı ----------
  for (const [ad, enerji] of [['bol', 999], ['dar', 40]]) {
    const P = await K.oyuncu('swpar' + ad, { yama: hazir(40, 1, p => { p.energy = enerji; }) });
    const k0 = await P.kayit(); const e = stageDef('1-2').energy;
    const rs = await paralel(30, () => P.act('battle.sweep', { stage: '1-2', n: 10 }));
    const k1 = await P.kayit(); const ok = oklar(rs);
    const runs = ok.reduce((a, r) => a + r.j.result.runs, 0), akce = ok.reduce((a, r) => a + r.j.result.akce, 0);
    not('2_sweep_paralel_' + ad, { istek: 30, basarili: ok.length, kodlar: [...new Set(rs.map(r => r.j.code || 'ok'))], toplam_runs: runs, enerji_once: k0.energy, enerji_sonra: k1.energy, beklenen_enerji: Math.max(0, k0.energy - runs * e), aşama_enerji: e, farmRuns: [k0.daily?.farmRuns || 0, k1.daily?.farmRuns], akce_fark: k1.akce - k0.akce, yanit_akce_toplam: akce, battles_fark: k1.stats.battles - k0.stats.battles, negatif_enerji: k1.energy < 0, http500: rs.filter(r => r.status >= 500).length }); }
  // ---------- 3) Karışık paralel: sweep + quick.run + battle.start aynı anda ----------
  { const P = await K.oyuncu('swkaris', { yama: hazir(40, 1, p => { p.energy = 60; }) });
    const k0 = await P.kayit();
    const rs = await Promise.all([...Array.from({ length: 10 }, () => P.act('battle.sweep', { stage: '1-2', n: 10 })), ...Array.from({ length: 10 }, () => P.act('quick.run', {})), ...Array.from({ length: 10 }, () => P.act('battle.start', { mode: 'stage', stage: '1-3' }))]);
    const k1 = await P.kayit();
    const sw = rs.slice(0, 10).filter(r => r.j.ok).reduce((a, r) => a + r.j.result.runs, 0), qr = rs.slice(10, 20).filter(r => r.j.ok).length, st = rs.slice(20).filter(r => r.j.ok).length;
    not('3_karisik_paralel', { sweep_runs: sw, quick_ok: qr, start_ok: st, kodlar: [...new Set(rs.map(r => r.j.code || 'ok'))], enerji: [k0.energy, k1.energy], harcanan: k0.energy - k1.energy, beklenen: sw * stageDef('1-2').energy + qr * (stageDef(k1.lastStage || '1-25')?.energy || 0) + st * stageDef('1-3').energy, farmRuns: k1.daily?.farmRuns, battle_acik: !!k1.battle, hav: k1.hav }); }
  // ---------- 4) quick.run: hedef dışı aşama, paralel ×30, bekleme ----------
  { const P = await K.oyuncu('qrun', { yama: hazir(40, 1) });
    const info = await P.act('quick.info', {});
    const yanlis = await P.act('quick.run', { stage: '1-1' }); const boss = await P.act('quick.run', { stage: '1-25' });
    const k0 = await P.kayit();
    const rs = await paralel(30, () => P.act('quick.run', {}));
    const k1 = await P.kayit();
    not('4_quick_run', { hedef: info.j.result?.stage, info_ok: info.j.result?.ok, info_why: info.j.result?.why, yanlis_asama: yanlis.j.code, boss_asama: boss.j.code, basarili: oklar(rs).length, kazanan: oklar(rs).filter(r => r.j.result.win).length, kodlar: [...new Set(rs.map(r => r.j.code || 'ok'))], enerji: [k0.energy, k1.energy], hav: k1.hav, farmRuns: [k0.daily?.farmRuns || 0, k1.daily?.farmRuns] }); }
  // ---------- 5) depth.sweep: koşullar, girdi, paralel ----------
  { const P = await K.oyuncu('dsw', { yama: hazir(40, 4, p => { p.depth = 0; p.depthPrev = 0; }) });
    const r0 = await P.act('depth.sweep', { n: 1 });
    await P.yama(p => { p.depthPrev = 30; });
    const gir = {}; for (const [ad, n] of [['n0', 0], ['nNeg', -3], ['nKesir', 2.5], ['n11', 11], ['nDev', 1e12], ['nStr', '3']]) { const r = await P.act('depth.sweep', { n }); gir[ad] = r.j.ok ? 'ok runs=' + r.j.result.runs : r.j.code; }
    const k0 = await P.kayit();
    const rs = await paralel(30, () => P.act('depth.sweep', { n: 10 }));
    const k1 = await P.kayit(); const runs = oklar(rs).reduce((a, r) => a + r.j.result.runs, 0);
    // depthPrev istemciden yazılabilir mi? (bilinmeyen alanlar yok sayılmalı)
    const r3 = await P.act('depth.sweep', { n: 1, depthPrev: 999, depth: 0 });
    not('5_depth_sweep', { depthPrev0: r0.j.code, girdi: gir, paralel_ok: oklar(rs).length, runs, kodlar: [...new Set(rs.map(r => r.j.code || 'ok'))], depth: [k0.depth, k1.depth], enerji: [k0.energy, k1.energy], harcanan: k0.energy - k1.energy, farmRuns: [k0.daily?.farmRuns, k1.daily?.farmRuns], ek_alan: r3.j.ok ? 'ok floor=' + r3.j.result.floor : r3.j.code, depthPrev_son: (await P.kayit()).depthPrev }); }
  // ---------- 6) CPU süresi: tek istek ms (sweep n=10 farklı kademelerde, depth.sweep n=10, quick.info, quick.run) ----------
  { const olc = {};
    for (const [ad, lvl, z, st] of [['z1_lvl40', 40, 1, '1-24'], ['z2_lvl40', 40, 2, '2-24'], ['z4_lvl65', 65, 4, '4-24'], ['z3_lvl65', 65, 3, '3-24']]) {
      const P = await K.oyuncu('cpu' + ad.replace(/_/g, ''), { yama: hazir(lvl, z) });
      const [r, ms] = await zaman(() => P.act('battle.sweep', { stage: st, n: 10 }));
      const [qi, msq] = await zaman(() => P.act('quick.info', {}));
      const qis = []; for (let i = 0; i < 5; i++) qis.push((await zaman(() => P.act('quick.info', {})))[1]);
      olc[ad] = { sweep_ms: Math.round(ms), runs: r.j.result?.runs, wins: r.j.result?.wins, code: r.j.code, quickinfo_ms: Math.round(msq), quickinfo_tekrar_ms: qis.map(Math.round), qi_hedef: qi.j.result?.stage, qi_ok: qi.j.result?.ok, qi_why: qi.j.result?.why };
    }
    const D = await K.oyuncu('cpudepth', { yama: hazir(65, 4, p => { p.depth = 40; p.depthPrev = 64; }) });
    const [dr, dms] = await zaman(() => D.act('depth.sweep', { n: 10 }));
    olc.depth_65 = { ms: Math.round(dms), runs: dr.j.result?.runs, wins: dr.j.result?.wins, code: dr.j.code };
    // ping tabanı
    const [, pms] = await zaman(() => D.act('ping', {})); olc.ping_ms = Math.round(pms);
    not('6_cpu', olc); }
  // ---------- 7) quick.info yükseltmesi: 25 istek/sn bütçesinde toplam CPU (tek adres) ----------
  { const P = await K.oyuncu('qiyuk', { yama: hazir(65, 2) });
    const t0 = process.hrtime.bigint(); const c0 = process.cpuUsage();
    for (let i = 0; i < 50; i++) await P.act('quick.info', {});
    const dur = Number(process.hrtime.bigint() - t0) / 1e6, cpu = process.cpuUsage(c0);
    const t1 = process.hrtime.bigint(); const c1 = process.cpuUsage();
    for (let i = 0; i < 50; i++) await P.act('ping', {});
    const dur2 = Number(process.hrtime.bigint() - t1) / 1e6, cpu2 = process.cpuUsage(c1);
    not('7_quickinfo_yuk', { quickinfo_50_ms: Math.round(dur), quickinfo_cpu_ms: Math.round((cpu.user + cpu.system) / 1000), ping_50_ms: Math.round(dur2), ping_cpu_ms: Math.round((cpu2.user + cpu2.system) / 1000) }); }
} catch (e) { console.error('HATA', e); process.exitCode = 1; }
finally { await K.close(); if (store?.close) await store.close(); }
