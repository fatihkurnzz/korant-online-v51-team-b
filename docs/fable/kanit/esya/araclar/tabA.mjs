import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]);const I=await import(pathToFileURL(resolve(root,'shared/items.js')));
const {itemBase,mainStats,WEAPONS,variantIds,SPECIAL,hasTier}=I;
const P=[[0,4],[1,7]];
const eff=(b,s)=>{const B=itemBase(b);return B.type==='staff'?(s.mag||0)+(s.elx||0):((s.atk||0)+(s.mag||0))*(B.hands===1?1.5:1);};
const rows=[];
for(const b of Object.keys(SPECIAL).filter(k=>k.startsWith('w:'))){const B=itemBase(b);const t=B.tier,cls=(WEAPONS[B.type].cls)[0],h=B.hands;
 // aynı kademe, aynı el sayısı, aynı ana sınıf: sıradan tabanlar (SPECIAL olmayan, varyantlar dahil)
 const alts=[];for(const [ty,W] of Object.entries(WEAPONS)){if(ty==='shield'||W.cls[0]!==cls||(W.hands)!==h&&!(h===1&&W.hands===1))continue;if(!hasTier(ty,t))continue;for(const v of variantIds(`w:${ty}:${t}`))if(!SPECIAL[v]&&itemBase(v))alts.push(v);}
 // kendi türünün formülü (ölçekli taban: KO değeri yerine)
 const own=WEAPONS[B.type].stats(t);
 const r={b,name:B.name,t,h,cls};
 for(const [g,p] of P){const s=mainStats({b,g,p});const k=g?'n7':'s4';r[k]=eff(b,s);let best=null;for(const a of alts){const v=eff(a,mainStats({b:a,g,p}));if(!best||v>best[1])best=[a,v,itemBase(a).name];}r[k+'best']=best;
  const m=[1,1.06,1.12,1.18,1.26,1.34,1.44,1.58][p]*(g?1.3:1);const o={};for(const x in own)o[x]=['crit','spd'].includes(x)?own[x]:Math.round(own[x]*m);if(['bow','xbow'].includes(B.type))o.atk=Math.round(o.atk*0.9);
  const oe=B.type==='staff'?(o.mag||0)+(o.elx||0):((o.atk||0)+(o.mag||0)+(B.type==='mace2'?(o.def||0):0))*(B.hands===1?1.5:1);r[k+'own']=oe;}
 rows.push(r);}
for(const r of rows){const f=(a,b)=>b?((a/b-1)*100).toFixed(0)+'%':'—';console.log(`| ${r.name} (\`${r.b}\`) | ${r.t} | ${r.h} | ${r.s4} / ${r.n7} | ${r.s4best?r.s4best[2]+' '+r.s4best[1]+' / '+r.n7best[1]:'—'} | ${r.s4best?f(r.s4,r.s4best[1])+' / '+f(r.n7,r.n7best[1]):'—'} | ${f(r.s4,r.s4own)} / ${f(r.n7,r.n7own)} |`);}
