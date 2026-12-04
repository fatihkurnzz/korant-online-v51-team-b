import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { kozPay, KOZ_WHOLE_UNITS } from '../../oyun-son/shared/katki.js';

const root=process.argv[2];
const manifest=JSON.parse(readFileSync(join(root,'manifest.json')));
const expected=manifest.battles_per_snapshot;
assert(Number.isInteger(expected)&&expected>=3);
const hash=s=>createHash('sha256').update(s).digest('hex');
for (const label of readdirSync(root).filter(name=>/^\d+-/.test(name)).sort()) {
  const file=join(root,label,'raw.jsonl');
  const raw=readFileSync(file);
  const proof=JSON.parse(readFileSync(join(root,label,'proof.json')));
  assert.equal(hash(raw),proof.raw_sha256);
  const [seed,path,tier,faction]=label.split('-');
  const days=raw.toString().trim().split('\n').map(JSON.parse);
  assert.equal(days.length,18);
  let units=0, campaign=0, old=0, wars=0;
  for (const day of days) {
    assert.equal(day.savas.length,expected);
    const scores=day.savas.map(b=>{
      const units=kozPay(b).payUnits;
      if(b.payUnits!==undefined) assert.equal(b.payUnits,units);
      return units;
    });
    units+=scores.reduce((a,b)=>a+b,0)*3/scores.length;
    campaign+=scores[0]+scores[1]+scores[2];
    old+=3*day.savas.reduce((a,b)=>a+b.eski,0)/scores.length;
    wars+=scores.length;
  }
  console.log(JSON.stringify({seed,path,tier:Number(tier),faction:Number(faction),wars,
    personal:units/KOZ_WHOLE_UNITS,old,whole:Math.floor(campaign/KOZ_WHOLE_UNITS),remaining:campaign%KOZ_WHOLE_UNITS,
    raw_sha256:proof.raw_sha256}));
}
