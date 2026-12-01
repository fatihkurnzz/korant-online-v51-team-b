// Kaynaktan: 45 aktör hamlesi sınırı, 4 sınıf, 8 uzmanlık, seviye aralığı; Meydan'da beraberlikte puan 0.
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const kok=resolve(process.argv[2]||'oyun-son'),L=n=>import(pathToFileURL(resolve(kok,'shared',n+'.js')));
const {PATHS}=await L('paths'),{CLASS_KEYS,ARENA,LEVEL_CAP,MAX_LEVEL}=await L('content'),{ENGINE_V}=await L('battle'),{ARENA_PTS}=await L('pvp');
const paths=Object.keys(PATHS),cls=[...new Set(paths.map(p=>PATHS[p].cls))];
console.log(JSON.stringify({ENGINE_V,arena_turnCap:ARENA.turnCap,arena:ARENA,sinif_sayisi:CLASS_KEYS.length,sinif:CLASS_KEYS,uzmanlik_sayisi:paths.length,uzmanlik:paths,uzmanlik_basina_sinif:Object.fromEntries(paths.map(p=>[p,PATHS[p].cls])),sinif_set:cls,LEVEL_CAP,MAX_LEVEL,ARENA_PTS},null,1));
