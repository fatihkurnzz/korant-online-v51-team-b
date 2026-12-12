import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const profiles = ['default', 'alt', 'offense'];

export const AFFIX_SCHEME = 'ni2a/sha256-level-sample-slot/v1';

export function affixSeed(level, sample, slot) {
  // The live item seed range is [0, 2147483647). Rejection keeps each value equally likely.
  const range = 2147483647;
  for (let attempt = 0; ; attempt++) {
    const word = createHash('sha256')
      .update(JSON.stringify([AFFIX_SCHEME, level, sample, slot, attempt]))
      .digest().readUInt32BE(0);
    if (word < 2 * range) return word % range;
  }
}

export function fixtureItems(player, items, level, sample, subCount, allowOverride = false) {
  return items.map(({ slot, b, g, p, x }) => {
    const it = { id: player.nextItem++, b, g, p };
    if (subCount(it)) {
      it.x = allowOverride && Number.isInteger(x) ? x : affixSeed(level, sample, slot);
    }
    return { slot, it };
  });
}

export function affixEvidence(subsOf) {
  const present = process.env.NI2_AFFIX_EVIDENCE === '1';
  const rows = [];
  return {
    record(level, sample, path, profile, stratum, faction, items) {
      if (present) rows.push({
        level, sample, path, profile, stratum, faction,
        items: items.map(({ slot, it }) => ({ slot, ...it, subs: subsOf(it) })),
      });
    },
    result() {
      return { affixScheme: AFFIX_SCHEME, ...(present ? { affixFixtures: rows } : {}) };
    },
  };
}

export function loadPlans(levels, strata, paths, { cost, sum, stoneGrade, minPlus, ok, eq }) {
  const plans = [];
  const planMap = new Map();
  const pinned = process.env.DENGE_KABUL === '1' || process.env.DENGE_FIKSTUR === '1';
  for (const profile of profiles) {
    const name = `fixtures_${profile}.json`;
    const source = pinned ? new URL(`./evidence/${name}`, import.meta.url) : resolve('evidence', name);
    for (const plan of JSON.parse(readFileSync(source, 'utf8')).plans) {
      if (!levels.includes(plan.L)) continue;
      const key = [profile, plan.L, plan.stratum, plan.path].join(':');
      const stratum = strata.find(item => item.id === plan.stratum);
      assert(stratum && paths.includes(plan.path) && !planMap.has(key), key);
      eq(new Set(plan.items.map(item => item.slot)).size, plan.items.length);
      eq([...new Set(plan.items.map(item => stoneGrade({
        b: item.b, g: item.g, p: minPlus(item.b),
      })))], [stratum.g]);
      const computed = sum(plan.items.map(item => cost(item.b, item.g, item.p)));
      for (const field of ['a', 's', 'dust']) {
        ok(Math.abs(computed[field] - plan.c[field]) < 1e-7, `${key}: ${field}`);
      }
      const row = { ...plan, profile };
      plans.push(row);
      planMap.set(key, row);
    }
  }
  if (pinned) {
    const count = levels.length * strata.length * profiles.length * paths.length;
    eq(planMap.size, count);
  }
  for (const plan of plans) {
    const reference = planMap.get(`default:${plan.L}:${plan.stratum}:sur`);
    if (!reference && !pinned) continue;
    assert(reference, `Eksik referans: ${plan.L}/${plan.stratum}`);
    const key = `${plan.profile}:${plan.L}:${plan.stratum}:${plan.path}`;
    for (const field of ['a', 's', 'dust']) {
      ok(Math.abs(plan.c[field] - reference.c[field]) < 1e-7, `${key}: eşit bütçe ${field}`);
    }
  }
  return { plans, planMap };
}

export function reportProgress(battles) {
  if (process.env.DENGE_KABUL === '1' && battles % 64 === 0) {
    process.stderr.write(`DENGE_ILERLEME ${battles}\n`);
  }
}

export function seedAudit() {
  const owners = new Map();
  return {
    record(series, index, ...seeds) {
      const owner = `${series}:${index}`;
      for (const seed of seeds) {
        assert(!owners.has(seed) || owners.get(seed) === owner,
          `Fikstür tohumu tekrar kullanıldı: ${seed}, ${owners.get(seed)} ve ${owner}`);
        owners.set(seed, owner);
      }
    },
    result() {
      return { fixtureSeeds: owners.size, reuseAcrossSeeds: 0 };
    },
  };
}
