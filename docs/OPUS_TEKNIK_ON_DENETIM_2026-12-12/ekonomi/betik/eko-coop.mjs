// EKO coop/Nöbet ortak oda yarışları: iki AYRI depo nesnesi (PG: iki havuz = iki sunucu örneği; mem: aynı nesne) üzerinden
// sunucunun kullandığı dispatch + sweepCoop yolu (HTTP katmanı coop için yalnız kimlik → pid çevirir; burada pid doğrudan verilir).
// node _opus_denetim/betik/eko-coop.mjs <mem|pg>
//  C1: oda bitti → 4 oyuncu × 8 paralel coop.done (iki depo) + 4 eşzamanlı sweepCoop (iki depo, internal claim) → her oyuncu tam 1 ödül
//  C2: son hamle (coop.act) ile 10 coop.view + 4 sweepCoop yarışı → nöbet belgesine sonuç tam bir kez işlenir (sıralı kontrol koşusuyla karşılaştırma)
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const root = resolve('oyun-son');
const M = Object.assign({}, ...await Promise.all(['bots', 'content', 'rng', 'memstore', 'world', 'coop', 'nobet', 'battle'].map(n => import(pathToFileURL(resolve(root, 'shared', n + '.js'))))));
const tur = process.argv[2] || 'mem';
const start = Date.parse('2026-12-03T12:20:00+03:00');
function mk(c, L, f, n) { const x = M.botPlayer((n * 400 + M.CLASS_KEYS.indexOf(c)) >>> 0, L, 0.5, f); delete x.bot; x.tut.end = 'skip'; x.akce = 1000000; x.name = c + n; x.energy = 200; x.pots = { hp: 2, mp: 2 }; return x; }
async function depolar() {
  if (tur === 'pg') {
    const { PgStore } = await import('../../sunucu/store-pg.mjs');
    const s0 = new PgStore(process.env.DATABASE_URL); await s0.pool.query('DROP TABLE IF EXISTS dd_players, dd_docs, dd_meta'); await s0.init(); await s0.close();
    const a = await new PgStore(process.env.DATABASE_URL).init(), b = await new PgStore(process.env.DATABASE_URL).init();
    return [a, b, async () => { await a.close(); await b.close(); }];
  }
  const m = new M.MemoryStore(); return [m, m, async () => {}];
}
const envOf = (now, seed) => ({ now, rand: M.rng(seed), nonce: () => 777777, dev: false, bots: false, guard: true, kor: true });
async function hazirla(stA, n0, now) {
  const ids = []; for (const [j, c] of ['warrior', 'priest', 'mage', 'rogue'].entries()) ids.push((await stA.create('tok' + n0 + j, mk(c, 55, 'sancak', n0 + j))).id);
  const act = (st, pid, type, a = {}, at = now) => M.dispatch(st, pid, { type, ...a }, envOf(at, 99));
  for (const id of ids) await act(stA, id, 'nobet.join', {}, start - 60000);
  let v; for (const id of ids) v = (await act(stA, id, 'coop.join')).result;
  return { ids, act, rid: v.id };
}
async function sonaKadar(st, act, rid, now, birakSon) { // birakSon: son hamleden önce dur
  let room = (await st.get('coop', rid)).doc, steps = 0;
  while (room.status !== 'over') {
    const { b } = M.replayRoom(room);
    const c = b.autoChoice();
    // bir sonraki hamle savaşı bitiriyor mu (kopya üzerinde dene)
    if (birakSon) { const t = M.replayRoom(room).b; const r2 = t.advance(c, 777777); if (r2.over) return { room, c, ctl: Number(b.pending.ctl), steps }; }
    await act(st, Number(b.pending.ctl), 'coop.act', { id: rid, i: room.acts.length, c }, now + 100 + steps++);
    room = (await st.get('coop', rid)).doc; if (steps > 500) throw new Error('bitmedi');
  }
  return { room, steps };
}
let [stA, stB, kapat] = await depolar();
const out = {};
const yenile = async () => { await kapat(); [stA, stB, kapat] = await depolar(); };
try {
  // ---- C1
  const now = start + 60000;
  const H = await hazirla(stA, 100, now);
  await sonaKadar(stA, H.act, H.rid, now, false);
  const later = start + 16 * 60000; // nöbet bitti: sweep 'reward' sorgusu odayı görür
  const ak0 = {}; for (const id of H.ids) ak0[id] = (await stA.byId(id)).state.akce;
  const isler = [];
  for (const id of H.ids.slice(0, 2)) for (let k = 0; k < 8; k++) isler.push(H.act(k % 2 ? stB : stA, id, 'coop.done', { id: H.rid }, later).then(r => ({ ok: 1, akce: r.result.akce }), e => ({ ok: 0, code: e.code })));
  for (let k = 0; k < 4; k++) isler.push(M.sweepCoop(k % 2 ? stB : stA, { now: later, rand: M.rng(5 + k), bots: false, dev: false }, 20).then(r => ({ sweep: r }), e => ({ sweepErr: e.message })));
  const rs = await Promise.all(isler);
  const fark = {}; for (const id of H.ids) fark[id] = (await stA.byId(id)).state.akce - ak0[id];
  const room = (await stA.get('coop', H.rid)).doc;
  const beklenen = Math.round(rs.find(r => r.ok)?.akce ?? -1);
  const doneOk = rs.filter(r => r.ok).length, sweepAward = rs.filter(r => r.sweep).reduce((a, r) => a + r.sweep.awarded, 0);
  out.C1 = { doneOk, sweepAward, toplamOdeme: doneOk + sweepAward, oyuncu: H.ids.length, akceFark: fark, done: room.done, kodlar: rs.filter(r => r.code).reduce((m, r) => (m[r.code] = (m[r.code] || 0) + 1, m), {}), sweepler: rs.filter(r => r.sweep || r.sweepErr) };
  const tekOdeme = Object.values(fark).every(v => v === Object.values(fark)[0] && v > 0);
  out.C1.durum = doneOk + sweepAward === H.ids.length && tekOdeme ? 'PASS' : 'FAIL';
  console.log('[' + tur + '] C1', JSON.stringify(out.C1));

  // ---- C2: kontrol (sıralı) ve yarış koşusu aynı tohumla
  async function c2(yaris, n0) {
    const H2 = await hazirla(stA, n0, now);
    const s = await sonaKadar(stA, H2.act, H2.rid, now, true);
    if (!s.c && s.c !== 0) return { hata: 'son hamle bulunamadı' };
    const at = now + 100 + s.steps;
    if (!yaris) await H2.act(stA, s.ctl, 'coop.act', { id: H2.rid, i: s.room.acts.length, c: s.c }, at);
    else {
      const j = [H2.act(stB, s.ctl, 'coop.act', { id: H2.rid, i: s.room.acts.length, c: s.c }, at).then(() => 'act-ok', e => 'act:' + e.code)];
      for (let k = 0; k < 10; k++) j.push(H2.act(k % 2 ? stA : stB, H2.ids[k % 4], 'coop.view', { id: H2.rid }, at).then(() => 'view-ok', e => 'view:' + e.code));
      for (let k = 0; k < 4; k++) j.push(M.sweepCoop(k % 2 ? stB : stA, { now: at, rand: M.rng(9), bots: false, dev: false }, 20).then(r => 'sweep:' + r.settled, e => 'sweepErr:' + e.message));
      const r = await Promise.all(j); if (!r.includes('act-ok')) await H2.act(stA, s.ctl, 'coop.act', { id: H2.rid, i: s.room.acts.length, c: s.c }, at).catch(() => {});
      var sonuc = r;
    }
    const R = (await stA.get('coop', H2.rid)).doc, N = (await stA.get('nobet', R.key)).doc;
    const by = Object.fromEntries(H2.ids.map(id => [id, N.by[String(id)]]));
    return { status: R.status, credited: R.credited, winner: R.over?.winner, pw: N.pw?.[R.party], pl: N.pl?.[R.party], by, sonuc };
  }
  // Kontrol ve yarış farklı nöbet partilerine düşer; karşılaştırma oyuncu başı 'by' farkı üzerinden (her koşu yeni 4 oyuncu, yeni parti)
  await yenile(); const K = await c2(false, 200); await yenile(); const Y = await c2(true, 300);
  const norm = x => Object.values(x.by).map(v => JSON.stringify(v)).sort();
  out.C2 = { kontrol: K, yaris: Y, durum: K.status === 'over' && Y.status === 'over' && JSON.stringify(norm(K)) === JSON.stringify(norm(Y)) && K.pw === Y.pw && K.pl === Y.pl ? 'PASS' : 'INCELE' };
  console.log('[' + tur + '] C2', JSON.stringify(out.C2));
} catch (e) { console.log('HATA', e.stack); } finally { await kapat(); }
