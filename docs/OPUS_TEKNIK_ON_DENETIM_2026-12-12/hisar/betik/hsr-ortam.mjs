// HSR ortak düzeneği: klan_fren/betik/ortam.mjs'nin uyarlaması (İKİ gerçek HTTP sunucu örneği aynı depoya; mem|file|pg).
// Ekler: (1) sunucu A'nın deposuna isteğe bağlı commit gecikmesi (gec.A ms) — yavaş commit/uzun yeniden oynatma benzetimi,
// (2) nüfus kapısı (faction-full) için nufus sayaç belgelerinin her oyuncudan önce silinmesi (ön koşul hazırlığı),
// (3) gerçek kör tohumlu kuşatma savaşı: battle.start(siege) → yerel motor + battle.act (sunucu nonce) → battle.finish (istenen saatte).
import { createServer } from '../../sunucu/sunucu.mjs';
import { MemoryStore } from '../../oyun-son/shared/memstore.js';
import { charCurrent } from '../../oyun-son/shared/account.js';
import { setupOf } from '../../oyun-son/shared/modes.js';
import { Battle } from '../../oyun-son/shared/battle.js';
import { minBattleMs } from '../../oyun-son/shared/guard.js';
import { botPlayer } from '../../oyun-son/shared/bots.js';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
export const AUTHM = await import('../../sunucu/auth.mjs');
export const saat = { T: Date.parse('2026-12-12T12:00:00+03:00') };
export const gec = { A: 0, B: 0 };
const listen = srv => new Promise(ok => srv.listen(0, '127.0.0.1', () => ok(srv.address().port)));
export const DAY = 86400000, MIN = 60000;
const sar = (st, k) => new Proxy(st, { get(t, p) { if (p === 'commit') return async w => { if (gec[k]) await new Promise(r => setTimeout(r, gec[k])); return t.commit(w); }; const v = t[p]; return typeof v === 'function' ? v.bind(t) : v; } });

export async function ortam(tur, o = {}) {
  AUTHM._resetThrottle(); AUTHM.AUTH.maxRegIp = 1e6;
  let ham, kapatDepo = async () => {}, hamB;
  if (tur === 'pg') {
    const { PgStore } = await import('../../sunucu/store-pg.mjs');
    const s0 = new PgStore(process.env.DATABASE_URL); await s0.pool.query('DROP TABLE IF EXISTS dd_players, dd_docs, dd_meta'); await s0.init(); await s0.close();
    ham = await new PgStore(process.env.DATABASE_URL).init(); hamB = await new PgStore(process.env.DATABASE_URL).init();
    kapatDepo = async () => { await ham.close(); await hamB.close(); };
  } else if (tur === 'file') {
    const { FileStore } = await import('../../sunucu/store-file.mjs');
    const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hsr-')), 'dunya.json');
    ham = hamB = await new FileStore(f).init(); kapatDepo = async () => ham.close();
  } else { ham = hamB = new MemoryStore(); }
  const stA = sar(ham, 'A'), stB = sar(hamB, 'B');
  const hatalar = []; const eskiErr = console.error; console.error = (...a) => hatalar.push(a.map(x => String(x?.stack || x)).join(' ').slice(0, 400));
  const opt = { bots: false, static: false, sweepMs: 0, build: 'hsr', now: () => saat.T, apiRps: 0, ...(o.srv || {}) };
  const S1 = createServer(stA, opt), S2 = createServer(stB, opt);
  const ports = [await listen(S1), await listen(S2)];
  const say = { istek: 0, s5xx: 0, conflict: 0 };
  const call = async (k, p, body, tok, hdr = {}) => {
    const r = await fetch(`http://127.0.0.1:${ports[k % 2]}${p}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-DD-Build': 'hsr', ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...hdr }, body: JSON.stringify(body ?? {}) });
    const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch { }
    say.istek++; if (r.status >= 500) say.s5xx++; if (j.code === 'conflict') say.conflict++;
    return { status: r.status, j };
  };
  const st = ham;
  const yama = async (pid, fn) => { for (let k = 0; k < 8; k++) { const r = await st.byId(pid); fn(r.state); if (await st.commit([{ t: 'player', id: pid, state: r.state, ver: r.ver }])) return r.state; } throw new Error('yama yazılamadı'); };
  const kayit = async pid => (await st.byId(pid)).state;
  const nufusSil = async () => { const rows = await st.query('nufus', { k1: 'nufus', limit: 500 }); if (rows.length) await st.commit(rows.map(r => ({ t: 'del', coll: 'nufus', id: r.id, ver: r.ver }))); };
  let n = 0;
  async function oyuncu(ad, o2 = {}) {
    await nufusSil();
    const user = (ad + 'q' + (++n)).toLowerCase().replace(/[^a-z0-9]/g, ''), sid = 's-' + user;
    const r = await call(0, '/api/auth/register', { user, pass: 'gizli12345' }); if (!r.j.ok) throw new Error('kayıt ' + JSON.stringify(r.j));
    const tok = r.j.token, hdr = { 'X-DD-Session': sid };
    const c = await call(1, '/api/char', { type: 'char.create', name: (ad.replace(/[^\p{L}\p{N}]/gu, '') + n).slice(0, 12), race: o2.race || 'sancak', cls: o2.cls || 'warrior', gender: 'm' }, tok, hdr);
    if (!c.j.ok) throw new Error('char ' + JSON.stringify(c.j));
    const pid = await charCurrent(st, 'u:' + user);
    const act = (type, a = {}, k = 0) => call(k, '/api/act', { type, ...a }, tok, hdr);
    const P = { ad, user, tok, pid, hdr, act, call: (k, p, b) => call(k, p, b, tok, hdr), yama: fn => yama(pid, fn), kayit: () => kayit(pid) };
    if (o2.yama) await P.yama(o2.yama);
    return P;
  }
  const kapat = async () => { console.error = eskiErr; await new Promise(ok => S1.close(ok)); await new Promise(ok => S2.close(ok)); await kapatDepo(); };
  return { tur, st, call, oyuncu, yama, kayit, hatalar, kapat, say, ports };
}
let tohum = 4242;
// ön koşul: kuşanmış güçlü kahraman (bots.js botPlayer eşyası/kahramanı kayda kopyalanır; yalnız hazırlık)
export const hazir = (lvl = 50, q = 0.95) => s => { const b = botPlayer(tohum++, lvl, q, s.faction); s.heroes = b.heroes; s.items = b.items; s.nextItem = b.nextItem; s.createdAt -= 30 * DAY; s.lvl = lvl; s.akce = 2000000; s.energy = 999; s.tut = s.tut || {}; s.tut.end = 'skip'; };
// Kör tohumlu gerçek kuşatma: start (saat şimdi) → bütün hamleler (saat sabit) → saat = bitis (en az start + tur tabanı) → finish
export async function kusatma(P, { k = 0, kf = k, bitis = null, basla = true, b0 = null } = {}) {
  let b = b0;
  if (basla) { const s = await P.act('battle.start', { mode: 'siege' }, k); if (!s.j.ok) return { start: s.j.code }; b = s.j.result.battle; }
  const bt = new Battle(setupOf(b)); let r = bt.advance(), i = 0;
  while (!r.over) { const c = bt.autoChoice(); const a = await P.act('battle.act', { id: b.id, i, c }, k); if (!a.j.ok) return { b, hata: a.j.code }; r = bt.advance(c, a.j.result.nz); i++; }
  const turns = bt.summary().turns, taban = b.at + minBattleMs(turns) + 1;
  return { b, turns, taban, ref: b.ref, bitir: async (t = bitis, kk = kf) => { saat.T = Math.max(t ?? taban, taban); const t0 = Date.now(); const f = await P.act('battle.finish', { id: b.id }, kk); return { f, ms: Date.now() - t0, kod: f.j.ok ? 'ok' : f.j.code, score: f.j.result?.score, win: f.j.result?.win }; } };
}
export const paralel = (n, f) => Promise.all(Array.from({ length: n }, (_, k) => f(k)));
export const kodlar = rs => { const m = {}; for (const r of rs) { const k = r.j ? `${r.status}:${r.j.code ?? 'ok'}` : String(r); m[k] = (m[k] || 0) + 1; } return m; };
export function defter(ad, dosya) {
  const satir = [];
  const yaz = () => dosya && fs.writeFileSync(dosya, JSON.stringify(satir, null, 1));
  return { kayit(id, durum, ayrinti) { satir.push({ id, durum, ayrinti }); console.log(`[${ad}] ${durum.padEnd(9)} ${id} :: ${typeof ayrinti === 'string' ? ayrinti : JSON.stringify(ayrinti)}`); yaz(); }, satir };
}
