import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const profiles = ['default', 'alt', 'offense'];

export function loadPlans(levels, strata, paths, { cost, sum, stoneGrade, minPlus, ok, eq }) {
  const plans = [];
  const planMap = new Map();
  for (const profile of profiles) {
    const url = new URL(`./evidence/fixtures_${profile}.json`, import.meta.url);
    for (const plan of JSON.parse(readFileSync(url, 'utf8')).plans) {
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
  for (const level of levels) {
    for (const { id } of strata) {
      const reference = planMap.get(`default:${level}:${id}:sur`);
      assert(reference, `Eksik referans: ${level}/${id}`);
      for (const profile of profiles) {
        for (const path of paths) {
          const key = `${profile}:${level}:${id}:${path}`;
          const plan = planMap.get(key);
          assert(plan, `Eksik fikstür: ${key}`);
          for (const field of ['a', 's', 'dust']) {
            ok(Math.abs(plan.c[field] - reference.c[field]) < 1e-7, `${key}: eşit bütçe ${field}`);
          }
        }
      }
    }
  }
  return { plans, planMap };
}

export function reportProgress(battles) {
  if (process.env.DENGE_KABUL === '1' && battles % 64 === 0) {
    process.stderr.write(`DENGE_ILERLEME ${battles}\n`);
  }
}
