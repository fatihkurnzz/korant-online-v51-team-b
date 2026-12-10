import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]),load=n=>import(pathToFileURL(resolve(root,'shared',n+'.js')));
const {botPlayer,soloPvpSkill}=await load('bots'),{PATHS}=await load('paths'),{CLASS_KEYS}=await load('content'),{unlockedSkills,heroStats}=await load('hero'),{SKILLS}=await load('skills'),{duelKit}=await load('kitsecici');
let fark=[],top=0;
for(const y of Object.keys(PATHS))for(let L=12;L<=65;L++){const cls=CLASS_KEYS.indexOf(PATHS[y].cls);for(let j=0,say=0;j<400&&say<6;j++){const p=botPlayer((100000+4*j+cls)>>>0,L,1,j%2?'ocak':'sancak','pvpSolo');if(p.heroes.h0.path!==y)continue;say++;
 const st=heroStats(p,'h0'),open=unlockedSkills(p,'h0').map(k=>SKILLS[k]).filter(soloPvpSkill);
 for(const ctl of [true,false]){top++;const a=duelKit(open,ctl,1,{yol:y,maxHp:st.maxHp,healPct:st.mods.healPct},5),b=duelKit(open,ctl,3,{yol:y,maxHp:st.maxHp,healPct:st.mods.healPct},5);if(a.join()!==b.join())fark.push(`${y}:${ctl?'kontrol':'hasar'}:L${L}:${a.join('+')}=>${b.join('+')}`);}}}
const ozet={};for(const f of fark){const [y,k,L]=f.split(':');(ozet[y+':'+k]??=new Set()).add(+L.slice(1));}
console.log(JSON.stringify({kurulum:top,farkli:fark.length,ozet:Object.fromEntries(Object.entries(ozet).map(([k,v])=>[k,[...v].sort((a,b)=>a-b)])),ornek:fark.slice(-2)}));
