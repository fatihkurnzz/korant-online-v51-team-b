// Kullanım: OYUN=<web adayı oyun-son> node kapi.mjs  (m56 ön koşul zinciri ve Destan bölüm listesi)
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const OYUN = process.env.OYUN || 'oyun-son', u = n => pathToFileURL(path.resolve(OYUN, 'shared', n)).href;
const { MQ } = await import(u('anagorev.js')); const { DESTAN } = await import(u('destan.js'));
const by = Object.fromEntries((MQ||[]).map(n=>[n.id,n]));
const need = new Set(); const walk = id => { if (need.has(id)) return; need.add(id); for (const q of by[id]?.pre||[]) walk(q); };
walk('m56');
for (const n of MQ) console.log((need.has(n.id)?'*':' '), n.id, n.ch, n.ad, '|', n.acik.slice(0,90), '| go', n.go, '| pre', (n.pre||[]).join(','));
console.log('---');
for (const d of DESTAN) console.log(d.id, d.roman, d.name, 'lvl', d.lvl, d.kind, Object.keys(d).join(','));
