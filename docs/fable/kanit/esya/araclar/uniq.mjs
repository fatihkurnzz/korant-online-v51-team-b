import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]);const I=await import(pathToFileURL(resolve(root,'shared/items.js')));
const {UNIQUES,SPECIAL,WEAPONS,JEWELS,mainStats,itemBase,refPrice}=I;
for(const [k,U] of Object.entries(UNIQUES)){ if(!U.type||U.armor)continue; const b='u:'+k,B=itemBase(b); const W=WEAPONS[U.type];
 const t=U.req/10+1.8, f=W.stats(t), form={};for(const x in f)form[x]=x==='crit'?f[x]*3:x==='spd'?f[x]:Math.round(f[x]*1.5);
 for(const p of [4,7]){const s=mainStats({b,g:2,p}); const eff=B.hands===1?1.5:1;
  const prim=(U.type==='staff'?(s.mag||0)+(s.elx||0):((s.atk||0)+(s.mag||0))*eff);
  const pm=[1,1.06,1.12,1.18,1.26,1.34,1.44,1.58][p]; const fprim=(U.type==='staff'?(form.mag||0)+(form.elx||0):((form.atk||0)+(form.mag||0))*eff)*pm;
  console.log([b,U.name,U.type,'h'+B.hands,'req'+U.req,SPECIAL[b]?'KO':'',p,prim,Math.round(fprim),((prim/fprim-1)*100).toFixed(1)+'%',refPrice({b,g:2,p}),JSON.stringify(s)].join('\t'));}}
