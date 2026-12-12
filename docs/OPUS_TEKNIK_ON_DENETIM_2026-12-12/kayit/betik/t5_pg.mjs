// KAY: PgStore — eşzamanlı göç, büyük durum, kaldırılmış eşya kimliğiyle /api/me (gerçek PostgreSQL 16, gerçek HTTP sunucu)
import path from 'node:path'; import { pathToFileURL } from 'node:url'; import fs from 'node:fs';
const KOK = path.resolve(process.argv[2]); const URL_ = process.env.DATABASE_URL; const imp = f => import(pathToFileURL(path.join(KOK, f)));
const { PgStore } = await imp('sunucu/store-pg.mjs'); const { createServer } = await imp('sunucu/sunucu.mjs'); const S = await imp('oyun-son/shared/state.js'); const { dispatch } = await imp('oyun-son/shared/world.js');
const pg = (await import(pathToFileURL(path.join(KOK, 'sunucu/node_modules/pg/lib/index.js')))).default;
const R = {}; const now = Date.now();
const c0 = new pg.Client(URL_); await c0.connect(); await c0.query('DROP TABLE IF EXISTS dd_players, dd_docs, dd_meta'); await c0.end();
const st = await new PgStore(URL_).init();
// 1) eşzamanlı göç: v1 kayıt, 12 paralel ping (iki ayrı havuz = iki sunucu örneği gibi)
{ const p = S.newPlayer({ name: 'Gocmen', faction: 'ocak', cls: 'mage' }, now); p.v = 1; delete p.pots; delete p.xpCurve; delete p.p35TierPolicy; p.xp = 40; p.heroes.h0.pts.int = 6; delete p.heroes.h0.pts.mp;
  const { id } = await st.create('tok-goc', p); const st2 = await new PgStore(URL_).init();
  const env = () => ({ now, rand: Math.random, guard: true, kor: true, bots: false });
  const res = await Promise.allSettled(Array.from({ length: 12 }, (_, i) => dispatch(i % 2 ? st : st2, id, { type: 'ping' }, env())));
  const son = await st.byId(id);
  R.esz_goc = { basarili: res.filter(r => r.status === 'fulfilled').length, ret: res.filter(r => r.status === 'rejected').map(r => r.reason.code || r.reason.message).slice(0, 5), v: son.state.v, pots: son.state.pots, mp: son.state.heroes.h0.pts.mp, int: son.state.heroes.h0.pts.int, ver: son.ver };
  await st2.close(); }
// 2) büyük durum (500 eşya + uzun posta) yazımı/okunması bayt bayt aynı mı
{ const p = S.newPlayer({ name: 'Buyuk Kayit', faction: 'sancak', cls: 'warrior' }, now); for (let i = 0; i < 500; i++) p.items.push({ id: 1000 + i, b: 'w:sword:0', g: 0, p: 1 }); p.uzun = 'ç'.repeat(200000);
  const { id } = await st.create('tok-buyuk', p); const g = await st.byId(id); R.buyuk = { bayt: JSON.stringify(p).length, ayni: JSON.stringify(g.state) === JSON.stringify(p) }; }
// 3) kuşanılı eşyanın tabanı içerikten kalkmış hesap → HTTP sunucuda /api/me
{ const srv = createServer(st, { bots: false, static: false, sweepMs: 0, build: 'b1' }); await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const call = async (pa, body, tok) => { const r = await fetch(`http://127.0.0.1:${port}${pa}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-DD-Session': 's1', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(body || {}) }); return { status: r.status, j: await r.json() }; };
  const reg = await call('/api/auth/register', { user: 'eskiesya', pass: 'gizli1234' }); const tok = reg.j.token;
  let r = await call('/api/char', { type: 'char.create', name: 'Eskiesya', race: 'sancak', cls: 'rogue', gender: 'm' }, tok); const pid = r.j.state ? null : null;
  const c = new pg.Client(URL_); await c.connect(); const row = (await c.query("SELECT id, state FROM dd_players WHERE name_key='eskiesya'")).rows[0]; const s = JSON.parse(row.state);
  s.items.find(i => i.id === s.heroes.h0.eq.wr).b = 'w:kaldirilmis_esya:0'; await c.query('UPDATE dd_players SET state=$2, ver=ver+1 WHERE id=$1', [row.id, JSON.stringify(s)]); await c.end();
  const me = await call('/api/me', {}, tok); const act = await call('/api/act', { type: 'item.unequip', slot: 'wr' }, tok); const ch = await call('/api/char', { type: 'char.select', id: '1' }, tok);
  R.kaldirilmis_esya = { me: [me.status, me.j.code], unequip: [act.status, act.j.code || 'ok'], char_select: [ch.status, ch.j.code || 'ok'] };
  srv.close(); }
await st.close(); console.log(JSON.stringify(R, null, 1)); fs.writeFileSync(process.argv[3], JSON.stringify(R, null, 1));
