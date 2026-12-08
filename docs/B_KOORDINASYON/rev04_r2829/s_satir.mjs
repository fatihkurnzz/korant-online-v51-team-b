import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const m=await import(pathToFileURL(resolve(process.argv[2],'shared/meydan-denge.js')));
const U=m.MEYDAN_UZMAN; console.log(Object.keys(U), U.order||U.ORDER||'');
for(const L of [30,31,32,33,34,35,36,37,38,39,40,41,60,61,62,63,64,65]){const r=U.S[L];console.log(L, JSON.stringify(r.slice(0,4).map(a=>Array.isArray(a)?a.map(x=>typeof x==='number'?+x.toFixed(3):x):a)).slice(0,400));}
