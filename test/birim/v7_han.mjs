// V7 K-03: Baharatlı Dem (Han %15 XP/Akçe, 5 savaş) günlük hakkı. Öbür içecekler ve çorba değişmez; gün dönünce hak yenilenir; eski kayıt onarılır.
import assert from 'node:assert/strict'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son'), al = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [H, S, C] = await Promise.all(['han', 'state', 'content'].map(al)); let n = 0;
const D = H.DRINKS.exp, G = 86400000, t0 = Date.parse('2026-12-02T10:00:00+03:00');
assert.deepEqual(D.effect, { xpPct: 15, akcePct: 15 }); assert.equal(D.battles, 5); assert.ok(Number.isInteger(D.perDay) && D.perDay >= 2 && D.perDay <= 4); n += 3;
const yeni = () => { const p = S.newPlayer({ name: 'Test Kahraman', faction: 'sancak', cls: 'warrior' }, t0); p.akce = 100000; return p; };
const ic = (p, id, now, confirm) => H.HAN_HANDLERS['han.drink'](p, { id, confirm }, { now });
{ const p = yeni(); let a = p.akce;
  for (let i = 1; i <= D.perDay; i++) { const r = ic(p, 'exp', t0 + i, true); assert.equal(r.used, i); assert.equal(r.perDay, D.perDay); assert.equal(p.akce, a - D.cost); a = p.akce; n += 3; }
  assert.throws(() => ic(p, 'exp', t0 + 99, true), e => e.code === 'daily-limit'); assert.equal(p.akce, a, 'reddedilen içim yan etkisiz'); assert.equal(p.han.buffs.exp, D.perDay); n += 3;
  ic(p, 'saldiri', t0 + 100, true); ic(p, 'savunma', t0 + 101, true); ic(p, 'saldiri', t0 + 102, true); assert.equal(p.han.buff.id, 'saldiri'); n++; // haksız içecekler sınırsız
  p.energy = 10; assert.equal(ic(p, 'corba', t0 + 103).soups, 1); n++;
  const r = ic(p, 'exp', t0 + G, true); assert.equal(r.used, 1, 'gün dönünce hak yenilenir'); n++; }
{ const p = yeni(); p.han = { buff: null, soupDay: 0, soups: 0 }; assert.equal(ic(p, 'exp', t0).used, 1); n++; // eski kayıt (buffs alanı yok)
  p.han.buffs = 'bozuk'; assert.equal(ic(p, 'exp', t0 + 1, true).used, 1); n++;
  p.han.buffs = { exp: -5 }; p.han.buffDay = C.dayKey(t0); assert.equal(ic(p, 'exp', t0 + 2, true).used, 1); n++; }
{ const p = yeni(); p.energy = 0; assert.throws(() => ic(p, 'yok', t0), e => e.code === 'bad-drink'); n++; }
console.log(`v7_han: ${n} denetim geçti (günlük hak ${D.perDay})`);
