// SRI: Kristal Nöbeti'nde kaybedilen savaşı battle.abandon ile kapatıp parti kaybından (partyFail=3) kaçma; savaş başına bedel yok.
//   cd sunucu && node ../_opus_denetim/betik/nobet_kacis.mjs [pg]
import { kur, saat } from '../../test/sunucu/guvenlik-yardim.mjs';
import { setupOf } from '../../oyun-son/shared/modes.js';
import { Battle } from '../../oyun-son/shared/battle.js';
const PG = process.argv[2] === 'pg';
const not = (k, v) => console.log(k, JSON.stringify(v));
const T0 = Date.parse('2026-11-27T13:16:00+03:00');
async function kos(ad, kacak) {
  let store; if (PG) { const { PgStore } = await import('../../sunucu/store-pg.mjs'); store = await new PgStore(process.env.DATABASE_URL).init(); }
  const K = await kur({ store, srv: { kor: true, proxy: true } });
  saat.T = T0 + (kacak ? 0 : 40 * 60000); // iki ayrı nöbet yuvası
  let P; for (const race of ['ocak', 'sancak']) { try { P = await K.oyuncu(ad + race.slice(0, 1), { race, yama: p => { p.lvl = 60; p.akce = 10000000; p.tut = p.tut || {}; p.tut.end = 'skip'; p.createdAt = saat.T - 30 * 86400000; } }); break; } catch { } }
  const j = await P.act('nobet.join', {}); saat.T += 5 * 60000;
  const log = []; let kod = null;
  for (let n = 0; n < 8; n++) {
    const s = await P.act('battle.start', { mode: 'nobet' }); if (!s.j.ok) { kod = s.j.code; break; }
    const b = s.j.result.battle, bt = new Battle(setupOf(b)); let r = bt.advance(), i = 0;
    const hp0 = b.party.reduce((a, u) => a + u.maxHp, 0); let terk = false;
    while (!r.over) {
      const can = bt.units ? bt.units.filter(u => u.side === 'A').reduce((a, u) => a + Math.max(0, u.hp), 0) : hp0;
      if (kacak && can < hp0 * 0.5) { terk = true; break; } // kötü gidiyor: çekil
      const c = bt.autoChoice(); const a = await P.act('battle.act', { id: b.id, i, c }); r = bt.advance(c, a.j.result.nz); i++; saat.T += 4000; }
    saat.T += 2000;
    const f = terk ? await P.act('battle.abandon', { id: b.id }) : await P.act('battle.finish', { id: b.id });
    log.push(terk ? 'terk' : (f.j.ok ? (f.j.result.win ? 'zafer' : 'yenilgi') : f.j.code));
  }
  const k = await K.kayit(P.pid), d = (await K.st.get('nobet', k.nobet.key)).doc;
  const out = { join: j.j.code || 'ok', savaslar: log, durma_kodu: kod, belge_pl: d.pl, belge_by: d.by[String(P.pid)], p_nobet_over: k.nobet.over, guard: k.guard?.score || 0 };
  await K.close(); if (store?.close) await store.close(); return out;
}
not('durust', await kos('nbdurust', false));
not('kacak', await kos('nbkacak', true));
