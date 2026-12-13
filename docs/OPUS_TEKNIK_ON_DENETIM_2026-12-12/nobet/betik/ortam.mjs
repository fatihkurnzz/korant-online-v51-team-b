// Kaynak: docs/OPUS_TEKNIK_ON_DENETIM_2026-12-12/ekonomi/betik/ortam.mjs (değiştirilmeden; yalnız srv seçenekleri ve sabit port desteği eklendi)
// EKO denetimi ortak düzeneği: İKİ gerçek HTTP sunucu örneği (createServer + listen) aynı depoya bağlı.
//   tur 'mem' : tek MemoryStore nesnesi, iki sunucu (aynı süreç)
//   tur 'file': tek FileStore nesnesi, iki sunucu
//   tur 'pg'  : iki AYRI PgStore (ayrı havuz = ayrı sunucu örneği) aynı PostgreSQL veritabanına
// Kayıt yaması (yama) yalnız ön koşul hazırlığıdır (seviye, akçe, eşya, hesap yaşı); saldırılar HTTP'den yapılır.
import { createServer } from '../../sunucu/sunucu.mjs';
import { MemoryStore } from '../../oyun-son/shared/memstore.js';
import { charCurrent } from '../../oyun-son/shared/account.js';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
export const AUTHM = await import('../../sunucu/auth.mjs');
export const saat = { T: Date.parse('2026-12-09T13:15:00+03:00') };
const listen = (srv, port = 0) => new Promise(ok => srv.listen(port, '127.0.0.1', () => ok(srv.address().port)));
export const DAY = 86400000;

export async function ortam(tur, o = {}) {
  AUTHM._resetThrottle(); AUTHM.AUTH.maxRegIp = 1e6;
  let stA, stB, kapatDepo = async () => {};
  if (tur === 'pg') {
    const { PgStore } = await import('../../sunucu/store-pg.mjs');
    const s0 = new PgStore(process.env.DATABASE_URL); await s0.pool.query('DROP TABLE IF EXISTS dd_players, dd_docs, dd_meta'); await s0.init(); await s0.close();
    stA = await new PgStore(process.env.DATABASE_URL).init(); stB = await new PgStore(process.env.DATABASE_URL).init();
    kapatDepo = async () => { await stA.close(); await stB.close(); };
  } else if (tur === 'file') {
    const { FileStore } = await import('../../sunucu/store-file.mjs');
    const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'eko-')), 'dunya.json');
    stA = stB = await new FileStore(f).init(); kapatDepo = async () => stA.close();
  } else { stA = stB = new MemoryStore(); }
  const hatalar = []; const eskiErr = console.error; console.error = (...a) => hatalar.push(a.map(x => String(x?.stack || x)).join(' ').slice(0, 400));
  const opt = { bots: false, static: false, sweepMs: 0, build: 'eko', now: () => saat.T, apiRps: 0, ...(o.srv || {}) };
  const S1 = createServer(stA, opt), S2 = createServer(stB, opt);
  const ports = [await listen(S1, o.ports?.[0] || 0), await listen(S2, o.ports?.[1] || 0)];
  const call = async (k, p, body, tok, hdr = {}) => {
    const r = await fetch(`http://127.0.0.1:${ports[k % 2]}${p}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-DD-Build': 'eko', ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...hdr }, body: JSON.stringify(body ?? {}) });
    const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch { }
    return { status: r.status, j };
  };
  const st = stA;
  const yama = async (pid, fn) => { for (let k = 0; k < 8; k++) { const r = await st.byId(pid); fn(r.state); if (await st.commit([{ t: 'player', id: pid, state: r.state, ver: r.ver }])) return r.state; } throw new Error('yama yazılamadı'); };
  const kayit = async pid => (await st.byId(pid)).state;
  let n = 0;
  async function oyuncu(ad, o2 = {}) {
    const user = ad.toLowerCase(), sid = 's-' + user + '-' + (++n);
    const r = await call(0, '/api/auth/register', { user, pass: 'gizli12345' }); if (!r.j.ok) throw new Error('kayıt ' + JSON.stringify(r.j));
    const tok = r.j.token, hdr = { 'X-DD-Session': sid };
    const c = await call(1, '/api/char', { type: 'char.create', name: ad.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 12), race: o2.race || 'sancak', cls: o2.cls || 'warrior', gender: 'm' }, tok, hdr);
    if (!c.j.ok) throw new Error('char ' + JSON.stringify(c.j));
    const pid = await charCurrent(st, 'u:' + user);
    // k: hangi sunucu örneği (çift = S1, tek = S2)
    const act = (type, a = {}, k = 0) => call(k, '/api/act', { type, ...a }, tok, hdr);
    const P = { user, tok, pid, hdr, act, call: (k, p, b) => call(k, p, b, tok, hdr), yama: fn => yama(pid, fn), kayit: () => kayit(pid) };
    if (o2.yama) await P.yama(o2.yama);
    return P;
  }
  const kapat = async () => { console.error = eskiErr; await new Promise(ok => S1.close(ok)); await new Promise(ok => S2.close(ok)); await kapatDepo(); };
  return { tur, st, stB, call, oyuncu, yama, kayit, hatalar, kapat, ports };
}
export const paralel = (n, f) => Promise.all(Array.from({ length: n }, (_, k) => f(k)));
export const oklar = rs => rs.filter(r => r.j.ok === true);
export const kodlar = rs => { const m = {}; for (const r of rs) { const k = `${r.status}:${r.j.code ?? 'ok'}`; m[k] = (m[k] || 0) + 1; } return m; };
export const zengin = (o = {}) => s => { s.createdAt -= 10 * DAY; s.lvl = o.lvl ?? 30; s.akce = o.akce ?? 1000000; s.yakut = o.yakut ?? 0; s.stones = o.stones ?? [100, 100, 100]; s.toz = o.toz ?? 100000; };
export const esya = (b = 'w:sword:2', g = 1, p = 5) => s => { s.items.push({ id: s.nextItem++, b, g, p }); };
// Basit sonuç defteri
export function defter(ad) {
  const satir = [];
  return {
    kayit(id, durum, ayrinti) { satir.push({ id, durum, ayrinti }); console.log(`[${ad}] ${durum.padEnd(5)} ${id} :: ${typeof ayrinti === 'string' ? ayrinti : JSON.stringify(ayrinti)}`); },
    satir,
  };
}
