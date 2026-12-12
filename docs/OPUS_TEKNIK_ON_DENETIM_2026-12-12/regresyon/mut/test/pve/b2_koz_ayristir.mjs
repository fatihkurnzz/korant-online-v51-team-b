import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { savas, yukle } from './ortak.mjs';

const [game, evidence, mode = 'snapshots'] = process.argv.slice(2);
const M = await yukle(game);
const profiles = new Map();
const hour = 3600000;
function equipment(p, slot) {
  return p.items.find(item => item.id === p.heroes.h0.eq[slot]);
}
for (const label of readdirSync(evidence).filter(name => /^\d+-/.test(name)).sort()) {
  const file = join(evidence, label, `snap_${label}.jsonl`);
  const rows = readFileSync(file, 'utf8').trim().split('\n').map(JSON.parse);
  profiles.set(label, rows.filter(row => M.raidOpen(row.at + hour) && row.p.lvl >= M.BASKIN.lvl));
}
function attributes(p) {
  const u = M.heroUnit(p, 'h0');
  const { atk, mag, spd, def, maxHp, maxMp, crit, critDmg, skills } = u;
  const weapon = equipment(p, 'wr');
  return {
    level: p.lvl, faction: p.faction, itemLevel: M.heroItemLevel(p, 'h0'),
    atk, mag, spd, def, maxHp, maxMp, crit, critDmg, skills,
    weapon: weapon ? { ...weapon, subs: M.subsOf(weapon) } : null,
  };
}

if (mode === 'snapshots') {
  for (const [label, rows] of profiles) {
    for (const { day, p } of rows) console.log(JSON.stringify({ label, day, ...attributes(p) }));
  }
} else if (mode === 'crossover' || mode === 'weapon') {
  const [rich, sparse] = ['991300001', '993300001'];
  const factionIndex = Number(process.env.FACTION_INDEX ?? 0);
  const repeats = Number(process.env.N ?? 256);
  for (const [dayIndex, day] of [40, 62].entries()) {
    for (const build of [rich, sparse]) {
      const src = profiles.get(`${build}-sur-3-${factionIndex}`).find(row => row.day === day);
      for (const gear of [rich, sparse]) {
        const donor = profiles.get(`${gear}-sur-3-${factionIndex}`).find(row => row.day === day);
        const test = structuredClone(src.p);
        assert.equal(test.lvl, donor.p.lvl);
        assert.equal(test.faction, donor.p.faction);
        const now = src.at + hour;
        if (build !== gear) {
          const imported = mode === 'weapon' ? ['wr'] : Object.keys(donor.p.heroes.h0.eq);
          const removed = mode === 'weapon' ? ['wr','wl'] : Object.keys(test.heroes.h0.eq);
          if (mode === 'weapon') {
            assert.equal(M.itemBase(equipment(test,'wr').b).hands,2);
            assert.equal(M.itemBase(equipment(donor.p,'wr').b).hands,2);
          }
          for (const slot of removed.filter(slot => Object.hasOwn(test.heroes.h0.eq,slot))) {
            M.apply(test, { type: 'item.unequip', slot }, { now });
          }
          const slots = imported.sort((a,b) => Number(b === 'wr') - Number(a === 'wr'));
          for (const slot of slots) {
            const item = structuredClone(equipment(donor.p, slot));
            // Preserve the implicit affix seed when assigning a fresh inventory ID.
            item.x = M.seedOf(item);
            item.id = test.nextItem++;
            test.items.push(item);
            M.apply(test, { type: 'item.equip', slot, id: item.id }, { now });
            assert.equal(test.heroes.h0.eq[slot], item.id);
          }
        }
        for (let i = 0; i < repeats; i++) {
          const p = structuredClone(test);
          p.pots = { hp: Math.max(2, p.pots?.hp || 0), mp: Math.max(2, p.pots?.mp || 0) };
          const seed = (1707101831 + Math.imul(((factionIndex * 2 + dayIndex) * 1024 + i), 0x9e3779b1)) >>> 0;
          const result = savas(M, p, { mode: 'baskin' }, now, seed);
          console.log(JSON.stringify({ day, factionIndex, build, gear, seed,
            damage: result.sum.bossDamage, old: Number(result.sum.bossDamage >= .5), attributes: attributes(test) }));
        }
      }
    }
  }
} else {
  throw Error(`Bilinmeyen ölçüm: ${mode}`);
}
