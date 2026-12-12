// SAV denetimi: ortak oda (Kristal Nöbeti) yarışları — gerçek HTTP. Düzenek guvenlik.test.mjs b) G-03 ile aynı.
//   cd sunucu && node ../_opus_denetim/betik/coop_yaris.mjs [pg]
import assert from 'node:assert/strict';
import { kur, saat } from '../../test/sunucu/guvenlik-yardim.mjs';
import { Battle } from '../../oyun-son/shared/battle.js';
import { botPlayer } from '../../oyun-son/shared/bots.js';
const PG = process.argv[2] === 'pg'; let store;
if (PG) { const { PgStore } = await import('../../sunucu/store-pg.mjs'); store = await new PgStore(process.env.DATABASE_URL).init(); }
const start = Date.parse('2026-11-27T10:00:00+03:00'); saat.T = start - 120000;
const K = await kur({ store, srv: { proxy: true } }); const out = {};
const yeniden = room => { const b = new Battle(room.setup); let r = b.advance(); for (const a of room.acts) { if (r.over) break; r = b.advance(a.c, a.nz); } return { b, r }; };
try {
  const P = [];
  for (let i = 0; i < 4; i++) P.push(await K.oyuncu('copcu' + i + (PG ? 'p' : ''), { yama: s => { const b = botPlayer(614320 + i, 50, 1, 'sancak'); for (const k of ['lvl', 'xp', 'heroes', 'items', 'nextItem']) s[k] = b[k]; s.tut.end = 'skip'; s.akce = 1e6; s.createdAt = start - 864000000; } }));
  saat.T = start - 60000; for (const X of P) assert.equal((await X.act('nobet.join')).j.ok, true);
  saat.T = start + 1000; let id; for (const X of P) { const j = await X.act('coop.join'); id ??= j.j.result.id; }
  const byPid = new Map(P.map(x => [String(x.pid), x]));
  const sonuc = [];
  for (let t = 0; t < 30 && sonuc.length < 3; t++) {
    const v = (await P[0].act('coop.view', { id, from: 0 })).j.result; if (v.status !== 'run') break;
    const room = (await K.st.get('coop', id)).doc, { b, r } = yeniden(room); if (r.over) break;
    const X = byPid.get(String(b.pending.ctl)); const c = b.autoChoice(); saat.T = room.turnAt - 5000;
    const cop = [c[0], c[1] ?? 0, 'J'.repeat(60000)];
    const a = await X.act('coop.act', { id, i: room.acts.length, c: cop });
    const R = await K.st.get('coop', id); const vw = await P[0].act('coop.view', { id, from: 0 });
    sonuc.push({ act_ok: a.j.ok, code: a.j.code, oda_bayt: JSON.stringify(R.doc).length, view_bayt: JSON.stringify(vw.j).length, saklanan_c_uzunluk: JSON.stringify(R.doc.acts.at(-1).c).length });
  }
  console.log(JSON.stringify(sonuc));
} finally { await K.close(); if (store?.close) await store.close(); }
