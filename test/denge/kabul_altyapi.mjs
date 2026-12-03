import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const profiles = ['default', 'alt', 'offense'];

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
