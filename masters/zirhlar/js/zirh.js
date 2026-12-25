import {penceIsigi} from './pence.js'
import {GLTFLoader} from '../../../oyun-son/vendor/three/addons.js'
import {parlaklik, yuvalar, zirhArtisi} from '../../ortak/parlaklik.js'

export const setler=[
 ['altin_pence','Altın Pençe','Suikastçı · Ork','rogue','1–2'],
 ['gece_muhafizi','Gece Muhafızı','Suikastçı · İnsan','rogue','3'],
 ['aslan_yelesi','Aslan Yelesi','Suikastçı','rogue','4–5'],
 ['ay_isigi','Ay Işığı','Şifacı · Priest','priest','6'],
 ['kizil_ejder','Kızıl Ejder','Savaşçı','warrior','7'],
 ['kor_bilgesi','Kor Bilgesi','Büyücü','mage','8']
].map(([id,ad,sinif,cls,foto])=>({id,ad,sinif,cls,foto}))

export async function zirhYukle(id,{arti=5,veri}={}){
 if(!setler.some(s=>s.id===id))throw new Error('Geçersiz set '+id)
 const loader=new GLTFLoader()
 const {scene:model}=veri?await loader.parseAsync(veri,''):await loader.loadAsync(new URL('../models/'+id+'.glb',import.meta.url).href)
 const gruplar=Object.fromEntries([...yuvalar,"cape"].map(k=>[k,[]]))
 const eklemler={},parcalar=[]
 model.traverse(o=>{
  if(o.isMesh){gruplar[o.userData.slot].push(o);parcalar.push(o)}
  else if(o.name)eklemler[o.name]=o
 })
 const uygula=parlaklik(model,arti)
 const isik=id==='altin_pence'?penceIsigi(parcalar):null
 if(isik)eklemler.torso.add(isik.root)
 function guc(p,renk){
  const seviye=uygula(typeof p==='object'?zirhArtisi(p):p,renk)
  isik?.guc(seviye)
  return seviye
 }
 function tick(t){isik?.tick(t)}
 function hareketli(){return !!isik?.root.visible}
 function goster(yuva,acik){for(const o of gruplar[yuva])o.visible=!!acik}
 function bagla(karakter=eklemler){
  for(const m of parcalar)if(!karakter[m.userData.joint]?.isObject3D)throw new Error('Eksik eklem '+m.userData.joint)
  for(const m of parcalar)karakter[m.userData.joint].add(m)
  if(isik)karakter.torso.add(isik.root)
 }
 function dispose(){
  isik?.dispose()
  model.removeFromParent()
  for(const m of parcalar){m.removeFromParent();m.geometry.dispose()}
  for(const mat of new Set(parcalar.map(m=>m.material))){for(const t of new Set([mat.map,mat.metalnessMap,mat.roughnessMap,mat.normalMap]))t?.dispose();mat.dispose()}
 }
 guc(arti)
 return {model,eklemler,gruplar,guc,tick,hareketli,goster,bagla,dispose}
}
