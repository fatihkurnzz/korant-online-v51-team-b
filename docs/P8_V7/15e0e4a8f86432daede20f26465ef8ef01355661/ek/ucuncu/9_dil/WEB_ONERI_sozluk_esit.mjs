import {pathToFileURL} from 'node:url';
const [A,B]=await Promise.all(process.argv.slice(2).map(x=>import(pathToFileURL(x).href)));
let fark=0; for(const ad of Object.keys(A)){ const e=JSON.stringify(A[ad])===JSON.stringify(B[ad]); if(!e) fark++; console.log(e?'birebir (sıra dahil)':'FARK',ad,Object.keys(A[ad]).length,Object.keys(B[ad]).length);} process.exit(fark?1:0);
