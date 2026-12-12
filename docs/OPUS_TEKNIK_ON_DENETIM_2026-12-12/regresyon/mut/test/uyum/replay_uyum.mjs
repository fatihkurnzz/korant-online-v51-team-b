// Eski motor sürümüyle başlamış savaşların (kayıt/replay) yeni motorda birebir aynı sonucu verdiğini ölçer.
//   node --experimental-default-type=module test/uyum/replay_uyum.mjs ESKI_KOK YENI_KOK [N] [OFF]
// ESKI_KOK ve YENI_KOK: içinde shared/ bulunan dizinler. Eski kökte gerçek battle.start dispatch ile savaş kurulur,
// eski motor otomatik oynar; kurulum + hamleler yeni motorun replay() işlevine verilir. Özet ve olay akışı eşit olmalı.
import assert from 'node:assert/strict'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const [oldRoot, newRoot] = process.argv.slice(2, 4).map(x => resolve(x)), N = Number(process.argv[4] || 6), OFF = Number(process.argv[5] || 910000);
const L = (root, n) => import(pathToFileURL(resolve(root, 'shared', n + '.js')));
const O = { bots: await L(oldRoot, 'bots'), game: await L(oldRoot, 'game'), battle: await L(oldRoot, 'battle'), modes: await L(oldRoot, 'modes'), hero: await L(oldRoot, 'hero'), rng: await L(oldRoot, 'rng'), content: await L(oldRoot, 'content') };
const Nw = { battle: await L(newRoot, 'battle') };
const now = Date.parse('2026-11-27T13:15:00+03:00');
const env = seed => ({ now, rand: O.rng.rng(seed), dev: false });
const cases = [
  ['arena', p => ({ mode: 'arena', opp: 0 })], ['stage', p => ({ mode: 'stage', stage: '1-1' })], ['banner', p => ({ mode: 'banner' })],
  ['siege', p => ({ mode: 'siege' })], ['anit', p => ({ mode: 'anit' })], ['depth', p => ({ mode: 'depth' })], ['kule', p => ({ mode: 'kule' })], ['well', p => ({ mode: 'well' })],
];
const stat = {}; let checks = 0, kosu = 0;
for (const [name, mk] of cases) for (const lvl of [12, 20, 30, 40, 50, 65]) for (let n = 0; n < N; n++) for (const fac of ['sancak', 'ocak']) {
  const seed = (OFF + n * 7919 + lvl * 131 + (fac === 'ocak' ? 17 : 0)) >>> 0, key = name;
  stat[key] ||= { kuruldu: 0, atlandi: 0, esit: 0, neden: {} };
  let p, b;
  try {
    p = O.bots.botPlayer(seed, lvl, 0.6, fac); delete p.bot; if (p.tut) p.tut.end = 'skip'; p.createdAt = now - 30 * 86400000;
    const foe = O.bots.botPlayer(seed + 4, lvl, 0.6, fac === 'ocak' ? 'sancak' : 'ocak');
    if (p.arena) p.arena.opp = [{ id: 'bot:1:1:1', name: 'F', rating: 1000, faction: foe.faction, units: [O.hero.heroUnit(foe, Object.keys(foe.heroes)[0])] }];
    p.energy = 999; if (p.daily) { p.daily.day = O.content.dayKey(now); p.daily.arena = 0; } if (p.weekly) p.weekly.week = O.content.weekKey(now);
    b = O.game.apply(p, { type: 'battle.start', ...mk(p) }, env(seed)).battle;
  } catch (e) { stat[key].atlandi++; const c = e.code || String(e.message).slice(0, 40); stat[key].neden[c] = (stat[key].neden[c] || 0) + 1; continue; }
  const s = O.modes.setupOf(b); assert.equal(b.eng, O.battle.ENGINE_V); checks++;
  const ev0 = []; const r0 = O.battle.autoPlay(s); const rr0 = O.battle.replay(s, r0.actions, (bb, ev) => ev0.push(...structuredClone(ev)));
  const ev1 = []; const r1 = Nw.battle.replay(structuredClone(s), r0.actions, (bb, ev) => ev1.push(...structuredClone(ev)));
  assert.ok(r1.ok, `${name} L${lvl} ${fac} seed ${seed}: yeni motor replay reddetti (${r1.reason})`); checks++;
  assert.deepEqual(r1.summary, rr0.summary, `${name} L${lvl} ${fac} seed ${seed}: özet farklı`); checks++;
  assert.deepEqual(ev1, ev0, `${name} L${lvl} ${fac} seed ${seed}: olay akışı farklı`); checks++;
  stat[key].kuruldu++; stat[key].esit++; kosu++;
}
console.log(JSON.stringify({ eski_motor: O.battle.ENGINE_V, yeni_motor: Nw.battle.ENGINE_V, N, OFF, gercek_savas: kosu, assertion: checks, kipler: stat }, null, 1));
assert.ok(kosu > 0, 'hiç savaş kurulamadı');
