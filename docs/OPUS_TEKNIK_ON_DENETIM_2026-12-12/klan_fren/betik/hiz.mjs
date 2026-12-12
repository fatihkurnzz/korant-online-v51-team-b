import { ortam, zengin } from './ortam.mjs';
const t0=Date.now(); const E = await ortam('mem'); const a=await E.oyuncu('Deneme1',{yama:zengin()}); console.log('1 oyuncu ms',Date.now()-t0);
const r=await a.act('clan.create',{name:'Kurtlar'}); console.log(JSON.stringify(r));
const v=await a.act('clan.view'); console.log(JSON.stringify(v).slice(0,600)); await E.kapat();
