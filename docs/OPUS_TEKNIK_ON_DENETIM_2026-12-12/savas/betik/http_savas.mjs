// SAV denetimi: sunucu otoriteli savaşın gerçek HTTP ile istismar denemeleri (createServer + listen, bellek ya da PG deposu).
// Kayıt yaması yalnız ön koşul (seviye, rakip listesi, enerji); saldırının kendisi HTTP'den.
//   cd sunucu && node ../_opus_denetim/betik/http_savas.mjs [pg]
import assert from 'node:assert/strict';
import { kur, paralel, oklar, setupOf, saat } from '../../test/sunucu/guvenlik-yardim.mjs';
import { Battle } from '../../oyun-son/shared/battle.js';
import { botPlayer } from '../../oyun-son/shared/bots.js';
import { heroUnit } from '../../oyun-son/shared/hero.js';
import { dayKey, weekKey } from '../../oyun-son/shared/content.js';
const PG = process.argv[2] === 'pg';
let store;
if (PG) { const { PgStore } = await import('../../sunucu/store-pg.mjs'); store = await new PgStore(process.env.DATABASE_URL).init(); }
const K = await kur({ store, srv: { kor: true, proxy: true } });
const sonuc = {}; const not = (k, v) => { sonuc[k] = v; console.log(k, JSON.stringify(v)); };
const hazirla = (lvl = 40) => p => { p.lvl = lvl; p.energy = 999; p.tut = p.tut || {}; p.tut.end = 'skip'; p.createdAt = saat.T - 30 * 86400000;
  const foe = botPlayer(4246, lvl, 0.6, 'ocak'); p.arena.opp = [0, 1, 2, 3, 4].map(i => ({ id: 'bot:1:1:' + i, name: 'F' + i, rating: 1000, faction: 'ocak', units: [heroUnit(foe, Object.keys(foe.heroes)[0])] })); };
const durust = async (P, b, sabir = 2500) => { const bt = new Battle(setupOf(b)); let r = bt.advance(), i = 0; while (!r.over) { const c = bt.autoChoice(); const a = await P.act('battle.act', { id: b.id, i, c }); assert.equal(a.j.ok, true, JSON.stringify(a.j)); r = bt.advance(c, a.j.result.nz); i++; saat.T += sabir; } return bt; };
const ileri = ms => { saat.T += ms; };
try {
  // ---------- 1) Tohum / gelecek zar sızıntısı ----------
  { const P = await K.oyuncu('sizinti', { yama: hazirla() });
    const s = await P.act('battle.start', { mode: 'stage', stage: '1-1' }); const b = s.j.result.battle;
    const st = s.j.state.battle, metin = JSON.stringify(s.j);
    const bt = new Battle(setupOf(b)); bt.advance(); const c0 = bt.autoChoice();
    const a = await P.act('battle.act', { id: b.id, i: 0, c: c0 });
    not('1_sizinti', { yanit_tohum_var: b.seed !== undefined, state_battle_alanlari: Object.keys(st || {}), state_nz_uzunluk_once: st?.nz?.length, act_sonrasi_state_nz: a.j.state?.battle?.nz?.length, act_yanit: Object.keys(a.j.result || {}), guard_fin_sess_gorunur: ['guard', 'fin', 'sess'].filter(k => k in (s.j.state || {})), yanit_bayt: metin.length });
    await P.act('battle.abandon', { id: b.id }); }
  // ---------- 2) battle.act anlamca geçersiz hamleyi kaydediyor mu (yetenek yok, iksir yok, yanlış hedef) ----------
  for (const [ad, kotu] of [['yok_yetenek', ['olmayan_yetenek', 0]], ['iksir_yok', ['@hp', 0]], ['yanlis_hedef', null]]) {
    const P = await K.oyuncu('gec' + ad.slice(0, 5), { yama: hazirla() });
    const b = (await P.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle;
    let c = kotu; if (!c) { const bt = new Battle(setupOf(b)); bt.advance(); c = [bt.autoChoice()[0], 9999]; }
    if (ad === 'iksir_yok') await P.yama(p => { p.battle.party.forEach(u => { if (u.pot) u.pot = { hp: 0, mp: 0 }; }); }); // iksirsiz kahraman
    const a = await P.act('battle.act', { id: b.id, i: 0, c }); ileri(60000);
    const f = await P.act('battle.finish', { id: b.id }); const k = await P.kayit();
    not('2_gecersiz_' + ad, { act_ok: a.j.ok, act_code: a.j.code, finish_code: f.j.code, guard_puan: k.guard?.score, guard_free: k.guard?.free, battle_acik: !!k.battle });
  }
  // ---------- 3) Paralel battle.start: enerji tek düşmeli; savaş ortasında yeni start ----------
  { const P = await K.oyuncu('paralelstart', { yama: hazirla() }); const e0 = (await P.kayit()).energy;
    const rs = await paralel(20, () => P.act('battle.start', { mode: 'stage', stage: '1-1' })); const e1 = (await P.kayit()).energy;
    const ikinci = await P.act('battle.start', { mode: 'stage', stage: '1-2' });
    not('3_paralel_start', { basarili: oklar(rs).length, kodlar: [...new Set(rs.map(r => r.j.code || 'ok'))], enerji_once: e0, enerji_sonra: e1, ortada_start: ikinci.j.code });
    const b = oklar(rs)[0].j.result.battle; await durust(P, b);
    // ---------- 4) Paralel battle.finish ×20 + abandon ×5 → tek ödül ----------
    const once = await P.kayit();
    const rf = await Promise.all([...Array.from({ length: 20 }, () => P.act('battle.finish', { id: b.id })), ...Array.from({ length: 5 }, () => P.act('battle.abandon', { id: b.id }))]);
    const son = await P.kayit();
    not('4_paralel_finish', { finish_ok: rf.slice(0, 20).filter(r => r.j.ok).length, abandon_ok: rf.slice(20).filter(r => r.j.ok).length, kodlar: [...new Set(rf.map(r => r.j.code || 'ok'))], akce_fark: son.akce - once.akce, xp_once: once.xp, xp_son: son.xp, battles: [once.stats.battles, son.stats.battles] }); }
  // ---------- 5) Hamlesiz / erken bitirme ----------
  { const P = await K.oyuncu('erken', { yama: hazirla() }); const b = (await P.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle;
    const f0 = await P.act('battle.finish', { id: b.id }); const k0 = await P.kayit();
    not('5_hamlesiz_finish', { code: f0.j.code, guard: k0.guard?.score, free: k0.guard?.free, battle_acik: !!k0.battle });
    // dürüst ama hızlı: hamleleri 0 ms arayla kaydet, hemen bitir
    const b2 = (await P.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle; const bt = await durust(P, b2, 0);
    const f1 = await P.act('battle.finish', { id: b2.id }); const k1 = await P.kayit();
    not('5_hizli_finish', { tur: bt.turns, code: f1.j.code, guard: k1.guard?.score }); }
  // ---------- 6) Puanlı Meydan: çekilme yenilgi sayılır; ama eksik hamleyle bitirme (replay ret) yenilgisiz kapatır mı? ----------
  { const P = await K.oyuncu('meydanka', { yama: hazirla() });
    // önce doğrulanmış bir savaş (G.rules = bu sürüm; "puansız ret" penceresi kapansın)
    const bx = (await P.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle; await durust(P, bx); assert.equal((await P.act('battle.finish', { id: bx.id })).j.ok, true);
    const a0 = (await P.kayit()).arena;
    const b = (await P.act('battle.start', { mode: 'arena', opp: 0 })).j.result.battle; ileri(30000);
    const ab = await P.act('battle.abandon', { id: b.id }); const a1 = (await P.kayit()).arena;
    const b2 = (await P.act('battle.start', { mode: 'arena', opp: 0 })).j.result.battle; ileri(30000);
    // birkaç dürüst hamle, sonra "kaybediyorum" → eksik listeyle bitir
    const bt = new Battle(setupOf(b2)); let r = bt.advance(); for (let i = 0; i < 2 && !r.over; i++) { const c = bt.autoChoice(); const a = await P.act('battle.act', { id: b2.id, i, c }); r = bt.advance(c, a.j.result.nz); ileri(2000); }
    const fe = await P.act('battle.finish', { id: b2.id }); const k2 = await P.kayit();
    not('6_meydan_kacis', { cekilme_ok: ab.j.ok, cekilme_forfeit: ab.j.result?.forfeit, losses: [a0.losses, a1.losses, k2.arena.losses], eksik_finish_code: fe.j.code, guard_puan: k2.guard?.score, savas_kapandi: !k2.battle });
    // Yeni hesap (doğrulanmış savaşı yok): ilk 5 ret puansız → bedava kaçış
    const Q = await K.oyuncu('meydanyeni', { yama: hazirla() }); const out = [];
    for (let n = 0; n < 6; n++) { const bq = (await Q.act('battle.start', { mode: 'arena', opp: 0 })); if (!bq.j.ok) { out.push(bq.j.code); break; } ileri(30000); const fq = await Q.act('battle.finish', { id: bq.j.result.battle.id }); const kq = await Q.kayit(); out.push({ code: fq.j.code, puan: kq.guard?.score, free: kq.guard?.free, losses: kq.arena.losses }); }
    not('6b_yeni_hesap_puansiz_kacis', out); }
  // ---------- 7) Hamle kaydı sınırı ve kayıt büyümesi (Anıt turnCap 100000) ----------
  { const P = await K.oyuncu('anitdos', { yama: hazirla(40) });
    const s = await P.act('battle.start', { mode: 'anit' }); if (!s.j.ok) not('7_anit', { start: s.j.code }); else {
      const b = s.j.result.battle; not('7_anit_turnCap', { turnCap: b.turnCap, hamle_siniri: b.turnCap + 8 });
      const olc = []; let i = 0; const hedef = Number(process.env.ANIT_N || 6000);
      for (const kont of [100, 1000, 3000, hedef]) { while (i < kont - 1) { const a = await P.act('battle.act', { id: b.id, i, c: ['x'] }); if (!a.j.ok) { olc.push({ dur: a.j.code, i }); break; } i++; }
        const t0 = performance.now(); const a = await P.act('battle.act', { id: b.id, i, c: ['x'] }); const ms = performance.now() - t0; i++;
        const rec = await P.kayit(); olc.push({ hamle: i, istek_ms: +ms.toFixed(1), yanit_bayt: JSON.stringify(a.j).length, kayit_bayt: JSON.stringify(rec).length }); }
      const t0 = performance.now(); const f = await P.act('battle.finish', { id: b.id }); not('7_anit_buyume', { olc, finish_code: f.j.code, finish_ms: +(performance.now() - t0).toFixed(1) }); } }
} finally { await K.close(); if (store?.close) await store.close(); }
console.log('SONUC', JSON.stringify(sonuc));
