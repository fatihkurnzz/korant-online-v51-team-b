// Hesap girişi: kullanıcı adı + şifre → oturum jetonu. Şifre scrypt (tuzlu) ile, jeton yalnız SHA-256 özetiyle saklanır.
// Belgeler depoda (her depo türünde aynı): 'auth_user' (anahtar: kullanıcı adı) ve 'auth_sess' (anahtar: jeton özeti).
// Hesap anahtarı (shared/account.js) = 'u:' + kullanıcı adı. Kurallar istemcideki ui-giris.js ipucuyla aynıdır.
import crypto from 'node:crypto';
import { GameError } from '../oyun-son/shared/util.js';

export const AUTH = { userRe: /^[a-z0-9_.]{3,20}$/, passMin: 8, passMax: 72, sessDays: 30, maxFail: 8, maxFailIp: 60, failWindowMs: 15 * 60000, maxRegIp: 6, regWindowMs: 60 * 60000, maxSess: 10, scryptPar: 4, scryptQueue: 64 };
const fail = (code, message, status = 400) => { const e = new GameError(code, message); e.status = status; throw e; };
const scryptRaw = (pass, salt) => new Promise((ok, no) => crypto.scrypt(pass, salt, 32, { N: 16384, r: 8, p: 1 }, (e, k) => (e ? no(e) : ok(k))));
export const tokenHash = t => crypto.createHash('sha256').update(String(t)).digest('hex');
export const acctKey = user => 'u:' + user;
const normUser = u => (typeof u === 'string' ? u.trim().toLowerCase() : '');
export function checkPass(p) {
  if (typeof p !== 'string' || p.length < AUTH.passMin || p.length > AUTH.passMax) fail('bad-pass', `Şifre ${AUTH.passMin}–${AUTH.passMax} karakter olmalı.`);
  if (!/\p{L}/u.test(p) || !/\d/.test(p)) fail('bad-pass', 'Şifre en az bir harf ve bir rakam içermeli.');
}
// Kaba kuvvet freni (sunucu örneği başına bellekte). Üç ayrı sayaç; biri dolarsa 429:
//   kullanıcı+adres (maxFail) · yalnız adres (maxFailIp; ad değiştirerek deneme)
// Fable V51: önceki sürüm yalnız kullanıcı+adres sayıyordu; X-Forwarded-For başlığını değiştiren istemci freni tümüyle aşabiliyordu.
const fails = new Map();
const hit = (k, cap, now) => { const f = fails.get(k); return !!(f && f.n >= cap && now - f.at < AUTH.failWindowMs); };
const bump = (k, now) => { const f = fails.get(k); fails.set(k, !f || now - f.at > AUTH.failWindowMs ? { n: 1, at: now } : { n: f.n + 1, at: f.at }); };
const tooMany = () => fail('rate', 'Çok fazla hatalı deneme. Biraz sonra tekrar dene.', 429);
// B-25: yalnız-kullanıcı kilidi (maxFailUser) kaldırıldı — başka adreslerden yapılan hatalı denemeler hesap sahibini kilitlemesin.
// Kilit kullanıcı+adres (maxFail) ve adres (maxFailIp) bileşimine bağlı; adres değiştirerek kaba kuvvete karşı scrypt maliyeti ve API freni kalır.
function throttle(user, ip, now) { if (hit('ui|' + user + '|' + ip, AUTH.maxFail, now) || hit('i|' + ip, AUTH.maxFailIp, now)) tooMany(); }
function failed(user, ip, now) { bump('ui|' + user + '|' + ip, now); bump('i|' + ip, now); if (fails.size > 50000) fails.clear(); }
// Kayıt freni: adres başına pencere içinde en çok maxRegIp yeni hesap (toplu hesap açma ve scrypt yükü)
const regs = new Map();
function regThrottle(ip, now) { const f = regs.get(ip); if (f && f.n >= AUTH.maxRegIp && now - f.at < AUTH.regWindowMs) fail('rate', 'Çok fazla kayıt denemesi. Biraz sonra tekrar dene.', 429); regs.set(ip, !f || now - f.at > AUTH.regWindowMs ? { n: 1, at: now } : { n: f.n + 1, at: f.at }); if (regs.size > 50000) regs.clear(); }
export function _resetThrottle() { fails.clear(); regs.clear(); } // yalnız testler
// scrypt eşzamanlılık sınırı: her çağrı ~16 MB ve onlarca ms işlemci; sınırsız eşzamanlı istek sunucuyu kilitler
let busy = 0; const waitQ = [];
async function limited(fn) {
  if (busy >= AUTH.scryptPar) { if (waitQ.length >= AUTH.scryptQueue) fail('busy', 'Sunucu yoğun. Biraz sonra tekrar dene.', 503); await new Promise(ok => waitQ.push(ok)); }
  busy++; try { return await fn(); } finally { busy--; waitQ.shift()?.(); }
}
const scrypt = (pass, salt) => limited(() => scryptRaw(pass, salt));
// Oturum bakımı: süresi dolanlar silinir; hesap başına en çok maxSess oturum (en eskiler düşer)
async function pruneSessions(store, user, now) {
  for (let tur = 0; tur < 5; tur++) {
    const rows = await store.query('auth_sess', { k1: user, order: 'n1', limit: 200 });
    const live = rows.filter(x => x.doc.exp >= now), drop = [...rows.filter(x => x.doc.exp < now), ...live.slice(0, Math.max(0, live.length - (AUTH.maxSess - 1)))];
    if (!drop.length) return;
    await store.commit(drop.map(x => ({ t: 'del', coll: 'auth_sess', id: x.id }))).catch(() => false);
    if (rows.length < 200) return;
  }
}

async function newSession(store, user, now) {
  const token = crypto.randomBytes(32).toString('base64url');
  const ok = await store.commit([{ t: 'put', coll: 'auth_sess', id: tokenHash(token), doc: { u: user, at: now, exp: now + AUTH.sessDays * 86400000 }, ver: null, k1: user, n1: now }]);
  if (!ok) fail('conflict', 'Eşzamanlı işlem. Tekrar dene.', 409);
  return token;
}
export async function register(store, { user, pass }, now, ip = '') {
  const u = normUser(user);
  if (!AUTH.userRe.test(u)) fail('bad-user', 'Kullanıcı adı 3–20 karakter (küçük harf, rakam, _ ya da .) olmalı.');
  checkPass(pass); regThrottle(ip, now);
  const salt = crypto.randomBytes(16).toString('hex'), hash = (await scrypt(pass, salt)).toString('hex');
  if (!(await store.commit([{ t: 'put', coll: 'auth_user', id: u, doc: { salt, hash, at: now }, ver: null, k1: 'u', n1: now }]))) fail('user-taken', 'Bu kullanıcı adı alınmış.', 409);
  return { user: u, token: await newSession(store, u, now) };
}
export async function login(store, { user, pass }, now, ip = '') {
  const u = normUser(user); throttle(u, ip, now);
  const r = AUTH.userRe.test(u) ? await store.get('auth_user', u) : null;
  // kullanıcı yoksa da aynı maliyetle hesapla (zamanlama farkıyla ad yoklanamasın)
  const salt = r?.doc.salt || 'yok', want = Buffer.from(r?.doc.hash || '0'.repeat(64), 'hex'), got = await scrypt(typeof pass === 'string' ? pass.slice(0, AUTH.passMax) : '', salt);
  if (!r || !crypto.timingSafeEqual(want, got)) { failed(u, ip, now); fail('bad-login', 'Kullanıcı adı ya da şifre yanlış.', 401); }
  fails.delete('ui|' + u + '|' + ip); // başarı: bu kullanıcı+adres sayacı sıfırlanır (adres sayacı kalır)
  await pruneSessions(store, u, now);
  return { user: u, token: await newSession(store, u, now) };
}
export async function session(store, token, now) {
  if (typeof token !== 'string' || token.length < 20 || token.length > 100) return null;
  const r = await store.get('auth_sess', tokenHash(token));
  if (!r || r.doc.exp < now) return null;
  return { user: r.doc.u, key: acctKey(r.doc.u), th: tokenHash(token), ver: r.ver };
}
export async function logout(store, token) { const th = tokenHash(token || ''); const r = await store.get('auth_sess', th); if (r) await store.commit([{ t: 'del', coll: 'auth_sess', id: th }]); return true; }
export async function changePassword(store, sess, { old, pass }, now, ip = '') {
  const r = await store.get('auth_user', sess.user); if (!r) fail('auth', 'Oturum bulunamadı.', 401);
  throttle(sess.user, ip, now); // çalınmış oturumla eski şifre denemesi de frenlenir
  if (!crypto.timingSafeEqual(Buffer.from(r.doc.hash, 'hex'), await scrypt(typeof old === 'string' ? old.slice(0, AUTH.passMax) : '', r.doc.salt))) { failed(sess.user, ip, now); fail('bad-login', 'Eski şifre yanlış.', 401); }
  checkPass(pass);
  const salt = crypto.randomBytes(16).toString('hex'), hash = (await scrypt(pass, salt)).toString('hex');
  if (!(await store.commit([{ t: 'put', coll: 'auth_user', id: sess.user, doc: { ...r.doc, salt, hash }, ver: r.ver, k1: 'u', n1: r.doc.at }]))) fail('conflict', 'Eşzamanlı işlem. Tekrar dene.', 409);
  // Şifre değişince hesabın BÜTÜN oturumları düşer (çalınmış jeton geçersiz olur); 200'lük sayfalarla tamamı silinir
  for (let tur = 0; tur < 50; tur++) { const rows = await store.query('auth_sess', { k1: sess.user, limit: 200 }); if (!rows.length) break; await store.commit(rows.map(x => ({ t: 'del', coll: 'auth_sess', id: x.id }))).catch(() => false); if (rows.length < 200) break; }
  return { token: await newSession(store, sess.user, now) };
}
