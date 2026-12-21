import * as T from '../../../oyun-son/vendor/three/build/three.module.min.js'
import {zirhYukle,setler} from './zirh.js'
export async function sahne(){
 const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
 const scene=new T.Scene(),c=new T.OrthographicCamera(-1,1,1,-1,.01,25)
 c.position.z=6
 scene.add(new T.HemisphereLight(0xfff6eb,0xb9c7ff,1.43))
 for(const [x,y,z,rgb,i] of [[-4,7,4,0xffe3c5,2.36],[4,1,3,0xc1dfff,1.61],[-2,4,-3,0xffdda7,3.9],[1,3,0,0xffffff,.81]]){
  const l=new T.DirectionalLight(rgb,i);l.position.set(x,y,z);scene.add(l)
 }
 const items=await Promise.all(setler.map(async d=>{
  const item=await zirhYukle(d.id)
  const p=new T.Group();p.add(item.model);scene.add(p)
  item.model.position.y=-1.195
  return {...item,d,p}
 }))
 function pose(i,t=0,motion=false){
  const a=items[i].eklemler,w=motion?Math.sin(t*3.6):0
  a.hips.position.y=1+.027*Math.abs(w)
  a.head.rotation.y=w*.11
  a.torso.rotation.y=.13*w
  for(const [s,k] of [[1,'R'],[-1,'L']]){
   a['arm'+k].rotation.set(-.03-.38*w*s,0,.17*s)
   a['elbow'+k].rotation.x=-.21-.13*w*s
   a['leg'+k].rotation.set((i===5?.16:.39)*s*w,0,.068*s)
   a['knee'+k].rotation.x=Math.max(0,s*w)*(i===5?.22:.55)
  }
 }
 return {r,scene,c,items,pose}
}
