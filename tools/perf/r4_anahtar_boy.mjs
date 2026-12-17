import fs from 'fs';
import { pathToFileURL } from 'url';
const A = (await import(pathToFileURL('oyun-son/js/astra-dizin.js'))).ASTRA, K = (await import(pathToFileURL('oyun-son/js/kit-dizin.js'))).KIT;
const S = process.argv[2] || 'docs/fable/kanit/v7/b4/';
const used = new Set(); for (const f of ['anahtar_sancak','anahtar_ocak']) { const j = JSON.parse(fs.readFileSync(S+f+'.json')); for (const a of ['ilk_ekran','olustur','ogretici','baskent','karakter_sec','baskent2']) for (const k of j.an[a]) used.add(k); }
const say = (ad, v) => { const tip = {}; let top = 0, kul = 0, kn = 0; const buyuk = []; for (const x of v) { const b = x[2]; const t = x[0].split(':')[0]; tip[t] = (tip[t]||0) + b; top += b; if (used.has(x[0])) { kul += b; kn++; } buyuk.push([b, x[0]]); } buyuk.sort((a,b)=>b[0]-a[0]); console.log(ad, v.length, 'top', top, 'kullanilan', kn, kul, JSON.stringify(tip)); console.log(' en büyük', buyuk.slice(0,25).map(x=>x[1]+'='+(x[0]/1e3|0)+'k'+(used.has(x[1])?'*':'')).join(' ')); };
console.log(Object.keys(A), JSON.stringify(A.v.slice(0,2)));
say('astra', A.v); say('kit', K.parts.map(([n,s,l])=>['kit:'+n,s,l]));
