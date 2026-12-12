// Güvenlik testlerinin ortak düzeneği: gerçek HTTP sunucusu (createServer + listen), bellek/dosya/PG deposu,
// sahte saat (T), hesap + karakter açma ve test kurulumu için kayıt yaması (yalnız ön koşul hazırlığı; saldırı HTTP'den yapılır).
import assert from 'node:assert/strict';
import { createServer } from '../../sunucu/sunucu.mjs';
import { MemoryStore } from '../../oyun-son/shared/memstore.js';
import { charCurrent } from '../../oyun-son/shared/account.js';
export const AUTHM = await import('../../sunucu/auth.mjs');

export const saat = { T: Date.parse('2026-11-27T13:15:00+03:00') };
export const now = () => saat.T;
const listen = srv => new Promise(ok => srv.listen(0, '127.0.0.1', () => ok(srv.address().port)));

export async function kur(o = {}) {
  AUTHM._resetThrottle();
  const st = o.store || new MemoryStore();
  const S = createServer(st, { bots: false, static: false, sweepMs: 0, build: 'g1', now, apiRps: 0, ...(o.srv || {}) });
  const port = await listen(S), base = `http://127.0.0.1:${port}`;
  // ham: gövde metin olarak gider (bozuk JSON, büyük gövde); başlıklar serbest
  const ham = async (path, raw, hdr = {}) => {
    const r = await fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...hdr }, body: raw });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { }
    return { status: r.status, j: j || {}, t };
  };
  const call = (path, body, tok, hdr = {}) => ham(path, JSON.stringify(body ?? {}), { ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...hdr });
  // kayıt yaması: test ön koşulu (seviye, akçe, eşya, hesap yaşı …). Sürüm kilidiyle yazılır.
  const yama = async (pid, fn) => { for (let k = 0; k < 5; k++) { const r = await st.byId(pid); fn(r.state); if (await st.commit([{ t: 'player', id: pid, state: r.state, ver: r.ver }])) return r.state; } throw new Error('yama yazılamadı'); };
  const kayit = async pid => (await st.byId(pid)).state;
  let n = 0;
  async function oyuncu(ad, o2 = {}) {
    const user = ad.toLowerCase(), sid = 's-' + user;
    const r = await call('/api/auth/register', { user, pass: 'gizli1234' }, null, { 'X-Forwarded-For': '10.0.0.' + (++n) });
    assert.equal(r.j.ok, true, JSON.stringify(r.j));
    const tok = r.j.token;
    const hdr = { 'X-DD-Session': sid, 'X-DD-Build': 'g1' };
    const c = await call('/api/char', { type: 'char.create', name: ad.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 12), race: o2.race || 'sancak', cls: o2.cls || 'warrior', gender: 'm' }, tok, hdr);
    assert.equal(c.j.ok, true, JSON.stringify(c.j));
    const pid = await charCurrent(st, 'u:' + user);
    const act = (type, a = {}, h2 = {}) => call('/api/act', { type, ...a }, tok, { ...hdr, ...h2 });
    const P = { user, tok, pid, hdr, act, yama: fn => yama(pid, fn), kayit: () => kayit(pid) };
    if (o2.yama) await P.yama(o2.yama);
    return P;
  }
  return { S, st, port, base, ham, call, oyuncu, yama, kayit, close: () => new Promise(ok => S.close(ok)) };
}
// Eşzamanlı n istek: hepsi aynı anda yola çıkar
export const paralel = (n, f) => Promise.all(Array.from({ length: n }, (_, k) => f(k)));
export const oklar = rs => rs.filter(r => r.j.ok === true);
export const setupOf = b => ({ party: b.party, waves: b.waves, seed: b.seed, enrageTurn: b.enrageTurn, turnCap: b.turnCap, restoreOnWave: !!b.opts.restoreOnWave, lead: !!b.lead, v: b.eng || 1, bdw: b.opts.bdw || null, drawOnCap: b.opts.drawOnCap === true, bannerRounds: b.opts.bannerRounds === true });
