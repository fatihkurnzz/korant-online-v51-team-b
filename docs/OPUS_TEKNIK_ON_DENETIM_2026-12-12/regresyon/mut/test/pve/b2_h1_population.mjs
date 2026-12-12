import assert from 'node:assert/strict';
import { HAFTASONU, oyuncu, PATHS8, savas, yukle } from './ortak.mjs';

const M=await yukle(process.argv[2]||'oyun-son');
const rows=[];
for (const path of PATHS8) {
  for (const faction of ['ocak','sancak']) {
    for (const gear of ['standard4','rare7']) {
      for (let n=0;n<4;n++) {
        const seed=(1717000001+Math.imul(rows.length*2,0x9e3779b1))>>>0;
        const p=oyuncu(M,path,65,gear,11720+n,faction);
        assert(!p.bot);
        const r=savas(M,p,{mode:'baskin'},HAFTASONU,seed,{kontrolReplay:n===0});
        rows.push({path,faction,gear,seed,damage:r.res.raid.d});
      }
    }
  }
}
console.log(JSON.stringify({bots:false,rows}));
