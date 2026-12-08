// Rahip kontrol kiti tanısı: v1 / v2 kit içeriği ve yetenek başına etkin solo şifa payı (savaş koşmaz)
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]),load=n=>import(pathToFileURL(resolve(root,'shared',n+'.js')));
const {botPlayer,soloPvpSkill}=await load('bots'),{PATHS}=await load('paths'),{CLASS_KEYS}=await load('content'),{unlockedSkills,heroStats}=await load('hero'),{SKILLS}=await load('skills'),{duelKit}=await load('kitsecici');
const lv=(process.argv[3]||'65').split(',').map(Number), yollar=(process.argv[4]||'otaci,bozan').split(',');
function bot(path,L){const cls=CLASS_KEYS.indexOf(PATHS[path].cls);for(let j=0;j<100;j++){const p=botPlayer((100000+4*j+cls)>>>0,L,1,'sancak','pvpSolo');if(p.heroes.h0.path===path)return p;}}
for(const L of lv)for(const y of yollar){const p=bot(y,L),st=heroStats(p,'h0'),open=unlockedSkills(p,'h0').map(k=>SKILLS[k]).filter(soloPvpSkill);
 const mult=s=>s.tree==='sifa'?(y==='bozan'?0.44:0.29):1;
 const pay=s=>s.fx.filter(f=>f.k==='heal').reduce((a,f)=>a+(f.flat||0)+(f.pct||0)*st.maxHp,0)*mult(s)*(1+(st.mods.healPct||0))/st.maxHp;
 const d=ids=>ids.map(id=>{const s=SKILLS[id];const k=[...new Set(s.fx.map(f=>f.k))].join('+');return `${id}[${k}${s.fx.some(f=>f.k==='heal')?' şifa%'+(100*pay(s)).toFixed(1):''}]`;}).join(' ');
 for(const ctl of [true,false]){const k1=duelKit(open,ctl,1,{yol:y,maxHp:st.maxHp,healPct:st.mods.healPct},5),k2=duelKit(open,ctl,2,{yol:y,maxHp:st.maxHp,healPct:st.mods.healPct},5);
  const sald=ids=>ids.filter(id=>SKILLS[id].fx.some(f=>f.k==='dmg'||f.k==='det')).length, olu=ids=>ids.filter(id=>{const s=SKILLS[id];return s.fx.some(f=>f.k==='heal')&&!s.fx.some(f=>f.k==='dmg'||f.k==='det')&&pay(s)<0.02;}).length;
  console.log(JSON.stringify({L,yol:y,kit:ctl?'control':'damage',maxHp:st.maxHp,v1:{saldiri:sald(k1),olu_sifa:olu(k1),k:d(k1)},v2:{saldiri:sald(k2),olu_sifa:olu(k2),k:d(k2)}}));}}
