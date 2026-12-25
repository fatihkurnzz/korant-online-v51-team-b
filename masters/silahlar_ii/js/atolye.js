import {parlaklik} from '../../ortak/parlaklik.js'
import * as T from '../../../oyun-son/vendor/three/build/three.module.min.js'
import {GLTFLoader} from '../../../oyun-son/vendor/three/addons.js'
import {katalog} from './katalog.js'
import {katman} from './efekt.js'
export {katalog}
export async function yukle(id,{elde=false,efekt,arti=5,veri}={}){
 const d=katalog.find(e=>e.id===id)
 if(!d)throw new Error('Bilinmeyen eşya '+id)
 const yol=(d.file==='ocak_yaran'?'../../silahlar/':'../')+'models/items/'+d.file+'.glb'
 const loader=new GLTFLoader()
 const gl=veri?await loader.parseAsync(veri,''):await loader.loadAsync(new URL(yol,import.meta.url).href)
 const model=gl.scene, guc=parlaklik(model,arti)
 let mesh,fx,gerilme=0
 model.traverse(o=>{if(o.isMesh)mesh=o})
 function ger(t){
   if(!mesh.morphTargetInfluences)return
   gerilme=T.MathUtils.clamp(t,0,1)
   mesh.morphTargetInfluences[0]=gerilme
 }
 function sec(ad){
   if(ad&&!d.fx.includes(ad))throw new Error('Geçersiz efekt '+ad)
   fx?.dispose()
   fx=ad?katman(d,ad,mesh.material):null
   if(fx)model.add(fx.root)
 }
 sec(efekt===undefined?d.fx[0]:efekt)
 if(elde){
   // Enine kabza Z boyunca kalır. Uç dirsekten yumruğa uzanan -Y eksenini izler.
   if(d.file==='donuk_dis')model.rotation.set(Math.PI,-Math.PI/2,0,'YXZ')
   else if(d.type==='Kalkan')model.rotation.y=-Math.PI/2
   else if(d.type!=='Asa'){model.rotateX(Math.PI/2);model.rotateOnWorldAxis(new T.Vector3(0,0,1),Math.PI/2)}
 }
 return {d,model,guc,mesh,ger,sec,tick(t){fx?.tick(t,gerilme)},dispose(){
   fx?.dispose();model.removeFromParent();mesh.geometry.dispose();mesh.material.map?.dispose();mesh.material.dispose()
 }}
}
