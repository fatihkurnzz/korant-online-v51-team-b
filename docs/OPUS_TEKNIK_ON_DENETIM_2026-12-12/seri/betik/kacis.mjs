// SRI denetimi (2): kipler arası kaçış/çekilme — gerçek HTTP (createServer+listen), kör kip (DD_KOR=1 varsayılan).
//   cd sunucu && node ../_opus_denetim/betik/kacis.mjs [pg] [kip,kip,...]
// Her kip için üç ayrı oyuncu: H = dürüst sonuna kadar (oto seçim) → finish; A = 2 hamle sonra battle.abandon; F = 2 hamle sonra battle.finish (eksik liste).
// A ve F'den sonra aynı kipe hemen yeniden giriş denenir (hak/enerji iadesi var mı = yeniden zar). Kayıt yaması yalnız ön koşul.
import { kur, saat } from '../../test/sunucu/guvenlik-yardim.mjs';
import { setupOf } from '../../oyun-son/shared/modes.js';
import { Battle } from '../../oyun-son/shared/battle.js';
import { botPlayer } from '../../oyun-son/shared/bots.js';
import { heroUnit } from '../../oyun-son/shared/hero.js';
const PG = process.argv[2] === 'pg';
const SEC = (process.argv.find(a => a.includes(',') || /^[a-z]+$/.test(a) && a !== 'pg' && !a.endsWith('.mjs')) || '').split(',').filter(Boolean);
let store; if (PG) { const { PgStore } = await import('../../sunucu/store-pg.mjs'); store = await new PgStore(process.env.DATABASE_URL).init(); }
const K = await kur({ store, srv: { kor: true, proxy: true } });
const not = (k, v) => console.log(k, JSON.stringify(v));
const T0 = Date.parse('2026-11-27T13:15:00+03:00'); // cuma 13:15 (Canlı Meydan penceresi; nöbet kaydı 13:15–13:20)
const CMT = Date.parse('2026-11-28T16:10:00+03:00'); // cumartesi 16:10 (baskın, yarık, akın)
const rakip = (lvl, n = 5, fac = 'ocak') => [...Array(n)].map((_, i) => { const foe = botPlayer(4246 + i, lvl, 0.9, fac); return { id: 'bot:1:1:' + i, name: 'F' + i, rating: 1000, faction: fac, units: [heroUnit(foe, Object.keys(foe.heroes)[0])] }; });
const temel = lvl => p => { p.lvl = lvl; p.energy = 999; p.akce = 10000000; p.seals = 5; p.tut = p.tut || {}; p.tut.end = 'skip'; p.createdAt = saat.T - 30 * 86400000; p.stages['1-24'] = 3; for (let n = 1; n <= 24; n++) p.stages['1-' + n] = 3; };
let say = 0;
async function oyuncu(kip, lvl, ek) { const ad = kip.slice(0, 6) + (++say); try { return await K.oyuncu(ad, { race: say % 2 ? 'ocak' : 'sancak', yama: p => { temel(lvl)(p); ek && ek(p); } }); } catch { return await K.oyuncu(ad + 'x', { race: say % 2 ? 'sancak' : 'ocak', yama: p => { temel(lvl)(p); ek && ek(p); } }); } } // nüfus dengesi (faction-full) olursa öbür ırk
// dürüst savaş: yerel motor + sunucu nonce; sabir: hamle arası sahte saat (tooFast tabanını aşmak için)
async function oyna(P, b, max = Infinity, sabir = 4000) {
  const bt = new Battle(setupOf(b)); let r = bt.advance(), i = 0;
  while (!r.over && i < max) { const c = bt.autoChoice(); const a = await P.act('battle.act', { id: b.id, i, c }); if (!a.j.ok) return { bt, i, hata: a.j.code }; r = bt.advance(c, a.j.result.nz); i++; saat.T += sabir; }
  const s = bt.summary ? bt.summary() : null; return { bt, i, over: r.over, winner: r.over ? s?.winner : null, hpA: bt.units?.filter(u => u.side === 'A').reduce((a, u) => a + Math.max(0, u.hp), 0) };
}
const isinma = async P => { const s = await P.act('battle.start', { mode: 'stage', stage: '1-1' }); const b = s.j.result.battle; await oyna(P, b); saat.T += 1000; const f = await P.act('battle.finish', { id: b.id }); return f.j.ok; };
const fotograf = async (P, kip) => { const k = await P.kayit(); return { akce: k.akce, san: k.san, energy: k.energy, daily: JSON.stringify(k.daily?.[kip] ?? k.daily?.boss ?? null), farm: k.daily?.farmRuns, weekly: JSON.stringify(k.weekly), arena: { r: k.arena?.rating, w: k.arena?.wins, l: k.arena?.losses, d: k.arena?.draws, live: k.arena?.live }, pend: JSON.stringify({ war: k.pend?.war, siege: k.pend?.siege, hisar: k.pend?.hisar, akin: k.pend?.akin, clan: k.pend?.clan }), battles: k.stats?.battles, rejected: k.stats?.rejected, guard: k.guard?.score || 0, gfree: k.guard?.free || 0, nobet: k.nobet ? { n: k.nobet.n, over: k.nobet.over } : null, kule: k.kule, depth: k.depth, yemin: JSON.stringify(k.yemin), feud: JSON.stringify(k.feud || k.arena?.feud || null)?.slice(0, 80), fin: k.fin?.id ?? null }; };
const fark = (a, b) => { const o = {}; for (const k of Object.keys(b)) { const x = JSON.stringify(a[k]), y = JSON.stringify(b[k]); if (x !== y) o[k] = [a[k], b[k]]; } return o; };
const nobetBelge = async (P) => { const k = await P.kayit(); if (!k.nobet) return null; const d = (await K.st.get('nobet', k.nobet.key))?.doc; return d ? { pl: d.pl, by: d.by?.[String(P.pid)] } : null; };

// Kip tanımları: lvl, hazırlık yaması, saat, başlatma argümanları, (ops.) ön işlem (HTTP), yeniden giriş argümanı
const KIPLER = {
  arena: { lvl: 40, t: T0, yama: p => { p.arena.opp = rakip(40, 5, p.faction === 'ocak' ? 'sancak' : 'ocak'); }, args: { mode: 'arena', opp: 0 } },
  live: { lvl: 40, t: T0, yama: p => { p.arena.liveOpp = rakip(40, 1, p.faction === 'ocak' ? 'sancak' : 'ocak')[0]; }, args: { mode: 'live' }, tekrarYama: p => { p.arena.liveOpp = rakip(40, 1, p.faction === 'ocak' ? 'sancak' : 'ocak')[0]; } },
  banner: { lvl: 45, t: T0, args: { mode: 'banner' } },
  siege: { lvl: 45, t: T0, on: async P => (await P.act('clan.create', { name: 'Kl' + P.pid })).j.code || 'ok', args: { mode: 'siege' } },
  anit: { lvl: 45, t: T0, args: { mode: 'anit' } },
  kule: { lvl: 65, t: T0, args: { mode: 'kule' } },
  depth: { lvl: 45, t: T0, args: { mode: 'depth' } },
  bossIlk: { lvl: 40, t: T0, args: { mode: 'stage', stage: '1-25' } },
  bossGunluk: { lvl: 40, t: T0, yama: p => { p.stages['1-25'] = 1; }, args: { mode: 'stage', stage: '1-25' } },
  nobet: { lvl: 60, t: T0, on: async P => (await P.act('nobet.join', {})).j.code || 'ok', onT: 60000, sonra: 6 * 60000, args: { mode: 'nobet' } },
  baskin: { lvl: 45, t: CMT, args: { mode: 'baskin' } },
  akin: { lvl: 45, t: CMT, args: { mode: 'akin' } },
  rift: { lvl: 45, t: CMT, args: { mode: 'rift' } },
  well: { lvl: 45, t: T0, args: { mode: 'well' } },
  seal: { lvl: 45, t: T0, args: { mode: 'seal' } },
  clanboss: { lvl: 45, t: T0, on: async P => (await P.act('clan.create', { name: 'Ob' + P.pid })).j.code || 'ok', args: { mode: 'clanboss' } },
  yemin: { lvl: 45, t: T0, args: { mode: 'yemin' } },
};
const tablo = {};
try {
  for (const [kip, D] of Object.entries(KIPLER)) {
    if (SEC.length && !SEC.includes(kip)) continue;
    const satir = {};
    for (const yol of ['H', 'A', 'F']) {
      try {
        saat.T = D.t - 120000; // ısınma ve ön işlemler için 2 dk önce
        const P = await oyuncu(kip, D.lvl, D.yama);
        if (yol === 'F') satir.F_isinma = await isinma(P);
        if (D.onT) saat.T = D.t + D.onT;
        if (D.on) satir[yol + '_on'] = await D.on(P);
        saat.T = D.t + (D.sonra || 0);
        const a0 = await fotograf(P, kip), nb0 = kip === 'nobet' ? await nobetBelge(P) : null;
        const s = await P.act('battle.start', D.args);
        if (!s.j.ok) { satir[yol] = { start: s.j.code, msg: s.j.message }; continue; }
        const b = s.j.result.battle; const a1 = await fotograf(P, kip);
        let o, son;
        if (yol === 'H') { o = await oyna(P, b); saat.T += 2000; son = await P.act('battle.finish', { id: b.id }); }
        else { o = await oyna(P, b, 2); saat.T += 2000; son = yol === 'A' ? await P.act('battle.abandon', { id: b.id }) : await P.act('battle.finish', { id: b.id }); }
        const a2 = await fotograf(P, kip), nb2 = kip === 'nobet' ? await nobetBelge(P) : null;
        // yeniden giriş (hak/enerji iadesi var mı?)
        if (D.tekrarYama) await P.yama(D.tekrarYama);
        let tekrar = null; if (yol !== 'H') { const t = await P.act('battle.start', D.args); tekrar = t.j.ok ? 'ok' : t.j.code; if (t.j.ok) await P.act('battle.abandon', { id: t.j.result.battle.id }); }
        satir[yol] = { hamle: o.i, motor_bitti: !!o.over, yerel_kazanan: o.winner, sonuc: son.j.ok ? { ok: 1, win: son.j.result?.win, forfeit: son.j.result?.forfeit, rating: son.j.result?.rating, points: son.j.result?.points, score: son.j.result?.score, nobet: son.j.result?.nobet ? { lost: son.j.result.nobet.lost, battleLost: son.j.result.nobet.battleLost } : undefined } : (son.j.code === undefined && son.j.ok === undefined ? 'bos' : son.j.code ?? 'ok-null'), giris_bedeli: fark(a0, a1), sonuc_farki: fark(a1, a2), ...(nb2 ? { nobet_belge: [nb0, nb2] } : {}), tekrar_giris: tekrar };
      } catch (e) { satir[yol] = { HATA: String(e?.stack || e).slice(0, 300) }; }
    }
    tablo[kip] = satir; not('KIP_' + kip, satir);
  }
} catch (e) { console.error('HATA', e); process.exitCode = 1; }
finally { await K.close(); if (store?.close) await store.close(); }
