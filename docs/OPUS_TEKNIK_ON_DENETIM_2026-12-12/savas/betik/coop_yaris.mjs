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
  for (let i = 0; i < 4; i++) P.push(await K.oyuncu('yarisci' + i + (PG ? 'p' : ''), { yama: s => { const b = botPlayer(614320 + i, 50, 1, 'sancak'); for (const k of ['lvl', 'xp', 'heroes', 'items', 'nextItem']) s[k] = b[k]; s.tut.end = 'skip'; s.akce = 1e6; s.createdAt = start - 864000000; } }));
  saat.T = start - 60000; for (const X of P) assert.equal((await X.act('nobet.join')).j.ok, true);
  saat.T = start + 1000; let id; for (const X of P) { const j = await X.act('coop.join'); id ??= j.j.result.id; }
  const byPid = new Map(P.map(x => [String(x.pid), x]));
  const tur = []; let sapma = 0, cift = 0;
  for (let t = 0; t < 40; t++) {
    const v = (await P[0].act('coop.view', { id, from: 0 })).j.result; if (v.status !== 'run') break;
    const R0 = await K.st.get('coop', id), room = R0.doc, { b, r } = yeniden(room); if (r.over) break;
    const n0 = room.acts.length, X = byPid.get(String(b.pending.ctl)); const c = b.autoChoice();
    const digerleri = P.filter(y => y !== X);
    // Yarış: sahibi 6 eşzamanlı aynı-i hamle (farklı hedefler), diğerleri onun yerine hamle; saat süre sınırına (turnAt) çok yakın,
    // aynı anda başka bir üye coop.view ile zaman aşımı yapay hamlesini tetiklemeye çalışır
    saat.T = room.turnAt - 1;
    const pr = [];
    for (let k = 0; k < 6; k++) pr.push(X.act('coop.act', { id, i: n0, c: k % 2 ? c : [c[0], (c[1] ?? 0) + k] }));
    for (const Y of digerleri) pr.push(Y.act('coop.act', { id, i: n0, c }));
    const gec = [null, 0, 1, 3, 8][t % 5]; if (gec !== null) { await new Promise(ok => setTimeout(ok, gec)); saat.T = room.turnAt + 1; for (const Y of digerleri) pr.push(Y.act('coop.view', { id, from: n0 })); }
    const rs = await Promise.all(pr);
    const R1 = await K.st.get('coop', id), room1 = R1.doc;
    const yeni = room1.acts.slice(n0), sahip = rs.slice(0, 6).filter(x => x.j.ok).length, baskasi = rs.slice(6, 9).filter(x => x.j.ok).length;
    tur.push({ gec, n0, yeni: yeni.map(a => a.by === 'auto' ? 'auto' : (a.by === String(X.pid) ? 'sahip' : 'BASKA:' + a.by)), sahip_ok: sahip, baskasi_ok: baskasi, kodlar: [...new Set(rs.map(x => x.j.code || 'ok'))] });
    if (yeni.filter(a => a.by !== 'auto').length > 1 || baskasi > 0 || sahip > 1) cift++;
    // Oda kendi içinde tutarlı mı: odadaki bütün hamleler replay ile geçerli olmalı
    try { yeniden(room1); } catch { sapma++; }
    saat.T += 1000;
  }
  out.turlar = tur.length; out.cift_ilerleme_ya_da_baskasi = cift; out.replay_hatasi = sapma; out.ornek = tur.slice(0, 10); out.dagilim = tur.reduce((a, x) => { const k = x.gec + ':' + x.yeni.join('+'); a[k] = (a[k] || 0) + 1; return a; }, {});
  // Bitişe kadar oto ilerlet (zaman aşımı yapay hamleleriyle), sonra coop.done ×8 paralel her oyuncu: akçe tek kez
  for (let g = 0; g < 400; g++) { const v = (await P[0].act('coop.view', { id, from: 0 })).j.result; if (v.status === 'over') break; saat.T += 26000; }
  const once = await Promise.all(P.map(x => x.kayit()));
  const rd = await Promise.all(P.flatMap(x => Array.from({ length: 8 }, () => x.act('coop.done', { id }))));
  const sonra = await Promise.all(P.map(x => x.kayit()));
  out.done = P.map((x, i) => ({ ok: rd.slice(i * 8, i * 8 + 8).filter(r => r.j.ok).length, akce_fark: sonra[i].akce - once[i].akce, odul: rd.slice(i * 8, i * 8 + 8).find(r => r.j.ok)?.j.result?.akce }));
  out.done_kodlar = [...new Set(rd.map(r => r.j.code || 'ok'))];
  const Rf = (await K.st.get('coop', id)).doc; out.oda = { status: Rf.status, credited: Rf.credited, acts: Rf.acts.length, auto: Rf.acts.filter(a => a.by === 'auto').length };
} finally { await K.close(); if (store?.close) await store.close(); }
console.log(JSON.stringify(out, null, 1));
