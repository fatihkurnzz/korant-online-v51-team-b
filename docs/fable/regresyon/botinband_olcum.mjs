// botInBand/botParty tek cagri CPU maliyeti ve botParty cagri sayisi. node --experimental-default-type=module botinband_olcum.mjs
import {botInBand} from '/home/claude/wt4/o_reg/oyun-son/shared/pvpops.js';import {botParty} from '/home/claude/wt4/o_reg/oyun-son/shared/bots.js';import {rng} from '/home/claude/wt4/o_reg/oyun-son/shared/rng.js';import {ilBand} from '/home/claude/wt4/o_reg/oyun-son/shared/pvp.js';
const cpu=()=>{const u=process.cpuUsage();return (u.user+u.system)/1000};
let t=cpu();for(let i=0;i<300;i++)botParty(i*7919+1,50,0.5,undefined,'pvpSolo');const per=(cpu()-t)/300;
const r=rng(123),out=[];for(let k=0;k<30;k++){const il=Math.round(100+r()*400),foe=r()<.5?'ocak':'sancak';t=cpu();botInBand(r,50,il,ilBand(il),foe);out.push(cpu()-t)}
out.sort((a,b)=>a-b);console.log(JSON.stringify({botParty_ms:+per.toFixed(3),botInBand_ms:{p50:+out[15].toFixed(1),p95:+out[28].toFixed(1),maks:+out[29].toFixed(1)},cagri_sayisi_kestirimi_p50:Math.round(out[15]/per)}));
