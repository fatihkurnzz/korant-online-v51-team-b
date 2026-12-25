import {parlaklik} from './parlaklik.js'
import * as T from '../../../oyun-son/vendor/three/build/three.module.min.js'
import {GLTFLoader} from '../../../oyun-son/vendor/three/addons.js'
import {katalog} from './katalog.js'
import {donukEfekti} from './donuk.js'
import {lugiasEfekti} from './lugias.js'
export {katalog}
export async function yukle(id,{elde=false,efekt,arti=5,veri}={}){
 const d=katalog.find(e=>e.id===id)
 if(!d)throw new Error('Bilinmeyen eşya '+id)
 const yol='../models/items/'+d.file+'.glb'
 const loader=new GLTFLoader()
 const gl=veri?await loader.parseAsync(veri,''):await loader.loadAsync(new URL(yol,import.meta.url).href)
 const model=gl.scene, guc=parlaklik(model,arti)
 let mesh,fx
 model.traverse(o=>{if(o.isMesh)mesh=o})
 function sec(ad){
   if(ad&&!d.fx.includes(ad))throw new Error('Geçersiz efekt '+ad)
   fx?.dispose()
   fx=null
   if(ad)fx=d.file==='donuk_dis'?donukEfekti(d.paths):lugiasEfekti(mesh.material)
   if(fx)model.add(fx.root)
 }
 sec(efekt===undefined?d.fx[0]:efekt)
 if(elde){
   // Enine kabza Z boyunca kalır. Uç dirsekten yumruğa uzanan -Y eksenini izler.
   if(d.file==='donuk_dis')model.rotation.set(Math.PI,-Math.PI/2,0,'YXZ')
   else {model.rotateX(Math.PI/2);model.rotateOnWorldAxis(new T.Vector3(0,0,1),Math.PI/2)}
 }
 return {d,model,guc,mesh,sec,tick(t){fx?.tick(t)},dispose(){
   fx?.dispose();model.removeFromParent();mesh.geometry.dispose();mesh.material.map?.dispose();mesh.material.dispose()
 }}
}
