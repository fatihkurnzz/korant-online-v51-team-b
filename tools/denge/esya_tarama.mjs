// Eşya dengesi taraması (k_esya): her tabanın ana statları iki ölçüm noktasında (Standart +4, Nadir +7; Eşsiz/KO kendi tablosu),
// aynı yuva + kademe (değer kademesi vt) + el sayısı + sınıf grubunda ortanca saldırıdan (ya da birincil stattan) sapma.
// Kullanım: node tools/denge/esya_tarama.mjs <kök> [json]  (kaynak DEĞİŞMEZ)
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]||'oyun-son'),load=n=>import(pathToFileURL(resolve(root,'shared',n+'.js')));
const I=await load('items');const {itemBase,mainStats,refPrice,SPECIAL,WEAPONS,TIERS,variantIds,UNIQUES,allBases,gradeOf,minPlus,maxPlusOf}=I;
const PTS=[{id:'std4',g:0,p:4},{id:'nad7',g:1,p:7}];
const bases=new Set(allBases());for(const k of Object.keys(SPECIAL))bases.add(k);for(const t of TIERS.keys())for(const w of Object.keys(WEAPONS))for(const b of variantIds(`w:${w}:${t}`))if(itemBase(b))bases.add(b);
const rows=[];
for(const b of bases){const B=itemBase(b);if(!B)continue;const ko=!!SPECIAL[b];
 for(const P of PTS){const g=gradeOf(b,P.g),p=Math.min(maxPlusOf({b}),Math.max(minPlus(b),B.kind==='jewel'&&ko?Math.min(P.p,2):P.p));const it={b,g,p,id:null};const s=mainStats(it);
  const hands=B.hands||0,eff=B.kind==='weapon'?(hands===1?1.5:1):1; // tek el: iki elle kavrama (×1,5) ya da sol el ile tamamlanan bütçe
  const prim=B.kind==='weapon'?(B.type==='staff'?(s.mag||0)+(s.elx||0)+(s.atk||0):(s.atk||0)*eff+(s.mag||0)*eff):B.kind==='shield'?(s.def||0):B.kind==='armor'?(s.def||0):(s.atk||0)+(s.mag||0)+(s.def||0)*2+(s.hp||0)/10;
  rows.push({b,name:B.name,kind:B.kind,type:B.type,slot:B.slots[0],hands,cls:(B.cls||['*']).join('+'),tier:B.tier,ko,uniq:!!B.unique,pt:P.id,g,p,price:refPrice(it),prim:Math.round(prim*10)/10,s});}}
// grup: tür ailesi (yuva + el + sınıf) + değer kademesi + ölçüm noktası; Eşsiz/KO ayrı işaretlenir ama aynı gruba girer
const key=r=>[r.kind,r.kind==='armor'?r.cls+':'+r.slot:r.slot,r.hands,r.kind==='weapon'?r.cls:'',r.tier,r.pt].join('|');
const G=new Map();for(const r of rows){const k=key(r);(G.get(k)||G.set(k,[]).get(k)).push(r);}
const med=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):0;};
for(const [k,L] of G){const base=L.filter(r=>!r.ko&&!r.uniq);const m=med((base.length?base:L).map(r=>r.prim));for(const r of L){r.med=m;r.dev=m?Math.round(1000*(r.prim/m-1))/10:null;r.n=L.length;}}
if(process.argv[3]==='json'){console.log(JSON.stringify(rows));process.exit(0);}
const out=rows.filter(r=>r.dev!==null&&Math.abs(r.dev)>20).sort((a,b)=>Math.abs(b.dev)-Math.abs(a.dev));
for(const r of out)console.log([r.pt,r.b,r.name,r.kind,r.slot,'h'+r.hands,r.cls,'t'+r.tier,r.ko?'KO':r.uniq?'U':'',r.prim,'med',r.med,(r.dev>0?'+':'')+r.dev+'%','₺'+r.price,JSON.stringify(r.s)].join('\t'));
