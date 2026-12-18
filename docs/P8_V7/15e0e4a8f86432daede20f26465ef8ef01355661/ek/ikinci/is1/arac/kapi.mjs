import { MQ } from '../../../../../../../oyun-son/shared/anagorev.js';
import { DESTAN } from '../../../../../../../oyun-son/shared/destan.js';
const by = Object.fromEntries((MQ||[]).map(n=>[n.id,n]));
const need = new Set(); const walk = id => { if (need.has(id)) return; need.add(id); for (const q of by[id]?.pre||[]) walk(q); };
walk('m56');
for (const n of MQ) console.log((need.has(n.id)?'*':' '), n.id, n.ch, n.ad, '|', n.acik.slice(0,90), '| go', n.go, '| pre', (n.pre||[]).join(','));
console.log('---');
for (const d of DESTAN) console.log(d.id, d.roman, d.name, 'lvl', d.lvl, d.kind, Object.keys(d).join(','));
