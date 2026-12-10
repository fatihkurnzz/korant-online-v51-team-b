import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const IT = await import(pathToFileURL(resolve(process.argv[2], 'shared', 'items.js')));
const all = (IT.allBases ? IT.allBases() : Object.keys(IT.ITEMS)).filter(b => b.startsWith('u:'));
const BUY = ['int', 'mag', 'elx', 'bolt', 'fire', 'ice', 'poison', 'holy', 'dark']; let n = 0; const etk = [];
for (const b of all) { let a, c; try { a = IT.itemStats({ id: 1, b, g: 2, p: 1 }); c = IT.itemStats({ id: 1, b, g: 2, p: 1, r: 1 }); } catch { continue; } n++;
  const ol = BUY.filter(k => a[k] > 0), ar = ol.filter(k => c[k] > a[k]); if (ol.length && ar.length < ol.length) etk.push(`${b}(${IT.itemBase(b).type}): artmayan ${ol.filter(k => !ar.includes(k)).join('/')}`); }
console.log(JSON.stringify({ essiz: n, buyu_stati_olan_ama_su_verince_artmayan: etk.length, liste: etk }));
