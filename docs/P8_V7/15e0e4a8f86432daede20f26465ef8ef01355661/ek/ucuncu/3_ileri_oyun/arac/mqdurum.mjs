import { readFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const [ROOT, KAYIT] = process.argv.slice(2); const R = resolve(ROOT), imp = n => import(pathToFileURL(resolve(R, 'shared', n + '.js')));
const M = Object.assign({}, ...await Promise.all(['memstore','anagorev','destan','world'].map(imp)));
const raw = JSON.parse(readFileSync(KAYIT,'utf8')); const s = new M.MemoryStore(); s.load(raw.dump); const p=(await s.byId(1)).state;
for (const q of M.MQ) { const st=M.mqState(p,q); if (st!=='done') console.log(q.id, st, q.ad, JSON.stringify(q).slice(0,260)); }
console.log('destan keys', Object.keys(p.destan||{}), JSON.stringify(p.destan).slice(0,300));
