// SAV denetimi: gerçek battle.start dispatch'iyle çok kipli savaş kurulumları üretir (kayit_uret.mjs yaklaşımı).
// Kullanım: node kurulum.mjs <oyun-son> <N> <cikti.json>
import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import fs from 'node:fs';
const [kokArg, NArg, cikti] = process.argv.slice(2);
const kok = resolve(kokArg), N = Number(NArg || 1200);
const L = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const O = { bots: await L('bots'), game: await L('game'), modes: await L('modes'), hero: await L('hero'), rng: await L('rng'), content: await L('content') };
// Cumartesi 13:15 (+03): Akın (saat%4) ve Gök Yarığı (hafta sonu) açık
const now = Date.parse('2026-11-28T12:15:00+03:00');
const env = seed => ({ now, rand: O.rng.rng(seed), dev: true });
const STAGES = ['1-1', '1-5', '1-10', '1-25', '2-3', '2-15', '2-25', '3-7', '3-20', '3-25', '4-4', '4-12', '4-25'];
const KIPLER = [
  ['arena', () => ({ mode: 'arena', opp: 0 })],
  ['stage', s => ({ mode: 'stage', stage: STAGES[s % STAGES.length], tier: (s >> 4) % 3 })],
  ['banner', () => ({ mode: 'banner' })], ['anit', () => ({ mode: 'anit' })], ['depth', () => ({ mode: 'depth' })],
  ['kule', () => ({ mode: 'kule' })], ['well', () => ({ mode: 'well' })], ['rift', () => ({ mode: 'rift' })],
  ['seal', () => ({ mode: 'seal' })], ['akin', () => ({ mode: 'akin' })], ['yemin', () => ({ mode: 'yemin' })],
];
const SEV = [12, 20, 25, 30, 40, 50, 60, 65];
const out = [], stat = {};
let i = 0;
while (out.length < N && i < N * 20) {
  const [kip, mk] = KIPLER[i % KIPLER.length], lvl = SEV[(i >> 3) % SEV.length], fac = (i >> 2) & 1 ? 'ocak' : 'sancak';
  const seed = (777000 + i * 7919) >>> 0; i++;
  const S = (stat[kip] ||= { ok: 0, skip: 0, neden: {} });
  try {
    const p = O.bots.botPlayer(seed, lvl, 0.6, fac); delete p.bot; if (p.tut) p.tut.end = 'skip'; p.createdAt = now - 30 * 86400000;
    p.energy = 999; p.seals = 5; if (p.daily) { p.daily.day = O.content.dayKey(now); p.daily.arena = 0; } if (p.weekly) p.weekly.week = O.content.weekKey(now);
    p.depth = (seed % 60); p.kule = seed % 40;
    if (p.pots) p.pots = { hp: 5, mp: 5 }; else p.pots = { hp: 5, mp: 5 };
    // aşama kilidini açmak için bütün aşamalara yıldız
    p.stages ||= {}; p.tstages ||= {}; p.p35TierLegacy = [1, 1]; for (const z of [1, 2, 3, 4]) for (let n = 1; n <= 25; n++) { p.stages[`${z}-${n}`] = 3; for (const t of [1, 2]) (p.tstages[t] ||= {})[`${z}-${n}`] = 3; }
    const foe = O.bots.botPlayer(seed + 4, lvl, 0.6, fac === 'ocak' ? 'sancak' : 'ocak');
    if (p.arena) p.arena.opp = [{ id: 'bot:1:1:1', name: 'F', rating: 1000, faction: foe.faction, units: [O.hero.heroUnit(foe, Object.keys(foe.heroes)[0])] }];
    const b = O.game.apply(p, { type: 'battle.start', ...mk(seed) }, { ...env(seed), kor: true, nonce: () => 0 }).battle;
    out.push({ kip, lvl, fac, seed, battle: b, setup: O.modes.setupOf(b) }); S.ok++;
  } catch (e) { S.skip++; const c = e.code || String(e.message).slice(0, 50); S.neden[c] = (S.neden[c] || 0) + 1; }
}
fs.writeFileSync(cikti, JSON.stringify(out));
console.log(JSON.stringify({ kurulum: out.length, deneme: i, stat }, null, 1));
