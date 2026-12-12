import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { KOZ_MILLI_UNITS, kozPay } from '../../oyun-son/shared/katki.js';

const [input, output] = process.argv.slice(2).map(value=>resolve(value));
assert(input && output && input!==output);
const digest = data=>createHash('sha256').update(data).digest('hex');
const manifest=readFileSync(join(input,'manifest.json'));
const {battles_per_snapshot:perDay}=JSON.parse(manifest);
const labels=readdirSync(input).filter(name=>/^\d+-/.test(name)).sort();
assert.equal(labels.length,512);
mkdirSync(output,{recursive:true});
let fights=0;
for (const label of labels) {
  const raw=readFileSync(join(input,label,'raw.jsonl'));
  const proof=JSON.parse(readFileSync(join(input,label,'proof.json')));
  assert.equal(proof.exit,0);
  assert.equal(digest(raw),proof.raw_sha256);
  const days=raw.toString().trim().split('\n').map(JSON.parse);
  assert.equal(days.length,18);
  for (const day of days) {
    assert.equal(day.savas.length,perDay);
    for (const row of day.savas) {
      const {ok,payUnits,pay}=kozPay(row);
      assert.equal(ok,Boolean(row.ok));
      const oldUnits=ok ? 5248+Math.round(60223*-Math.expm1(-Math.max(0,row.D/row.bHp+
        Math.min(.15,Math.min(.1,row.H/row.bHp)+Math.min(.1,row.A/row.bHp)+
          Math.min(.1,row.M/row.bHp)+Math.min(.05,row.C/row.bHp))-.32)/2.5)) : 0;
      assert.equal(oldUnits,row.payUnits);
      assert.equal(row.pay,oldUnits/KOZ_MILLI_UNITS);
      Object.assign(row,{pay,payUnits});
      fights++;
    }
  }
  const folder=join(output,label);
  mkdirSync(folder,{recursive:true});
  const rescored=days.map(row=>JSON.stringify(row)).join('\n')+'\n';
  writeFileSync(join(folder,'raw.jsonl.tmp'),rescored);
  renameSync(join(folder,'raw.jsonl.tmp'),join(folder,'raw.jsonl'));
  writeFileSync(join(folder,'proof.json'),JSON.stringify({
    source_raw_sha256:proof.raw_sha256,raw_sha256:digest(rescored),
  })+'\n');
}
writeFileSync(join(output,'manifest.json'),manifest);
console.log(JSON.stringify({trajectories:labels.length,fights,input_manifest_sha256:digest(manifest)}));
