import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { savas, yukle } from './ortak.mjs';

const [root, planFile, snapshots, output, workerText, countText] = process.argv.slice(2);
const M = await yukle(root);
const worker = Number(workerText), count = Number(countText);
assert(Number.isInteger(worker) && Number.isInteger(count) && worker >= 0 && worker < count);
const hash = value => createHash('sha256').update(value).digest('hex');
const bytes = readFileSync(planFile);
const identity = hash(bytes);
const plan = JSON.parse(bytes);
for (const { label, input, days } of plan.jobs.filter((_, index) => index % count === worker)) {
  const target = join(output, label + '.json');
  if (existsSync(target)) {
    const check = JSON.parse(readFileSync(target));
    assert.equal(check.identity, identity);
    assert.equal(hash(JSON.stringify(check.rows)), check.raw_sha256);
    continue;
  }
  const file = readFileSync(join(snapshots, label, `snap_${label}.jsonl`));
  assert.equal(hash(file), input);
  const entries = new Map(file.toString().trim().split('\n').map(line => {
    const row = JSON.parse(line);
    return [row.day, row];
  }));
  const rows = days.map(({ day, band, n, start }) => {
    const snapshot = entries.get(day);
    const now = snapshot.at + 3600000;
    assert(M.raidOpen(now) && snapshot.p.lvl >= M.BASKIN.lvl);
    const battles = Array.from({ length: n }, (_, i) => {
      const p = structuredClone(snapshot.p);
      p.pots = { hp: Math.max(2, p.pots?.hp || 0), mp: Math.max(2, p.pots?.mp || 0) };
      const seed = start + 2*i;
      const r = savas(M, p, { mode: 'baskin' }, now, seed, { kontrolReplay: i === 0 });
      const { D,H,A,M: mitigation,C,acts,eff,bHp,pay,ok,why } = r.res.katki;
      return { seed, damage:r.sum.bossDamage, old:Number(r.sum.bossDamage >= .5),
        D,H,A,M:mitigation,C,acts,eff,bHp,pay,ok,why };
    });
    return { day, band, battles };
  });
  const temporary = target + '.tmp';
  writeFileSync(temporary, JSON.stringify({ label, identity, raw_sha256:hash(JSON.stringify(rows)), rows })+'\n');
  renameSync(temporary,target);
  console.error(label);
}
