import * as T from '../../../oyun-son/vendor/three/build/three.module.min.js'
import {zirhYukle,setler} from './zirh.js'
export async function sahne(){
 const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
 const scene=new T.Scene(),c=new T.OrthographicCamera(-1,1,1,-1,.01,25)
 c.position.z=6
 // Softboxes around the turntable provide broad reflections on curved metal.
 const data=new Uint16Array(256*128*4)
 for(let i=0;i<128;i++)for(let j=0;j<256;j++){
  const v=(i/128-.5)*Math.PI,u=(j/128-1)*Math.PI
  const x=Math.cos(v)*Math.cos(u),y=Math.sin(v),z=Math.cos(v)*Math.sin(u)
  const box=(a,b,c,w,h)=>Math.exp(-1*(((x-a)**2+(z-c)**2)/w+(y-b)**2/h)**1.5)
  const key=box(-.69,.5,.54,.134,.53)*4.7,fill=box(.83,.23,.5,.047,.52)*3.1
  const rim=box(.46,.5,-.73,.21,.5)*5.3,base=.14+.31*Math.max(0,y)+.25*Math.max(0,-y)+1.6*box(.12,.95,-.27,.29,.3)
  const n=(i*256+j)*4
  ;[base+key+.64*fill+rim,base+.88*key+.84*fill+.89*rim,base+.72*key+fill+rim*.64,1].forEach((v,k)=>data[n+k]=T.DataUtils.toHalfFloat(v))
 }
 const env=new T.DataTexture(data,256,128,T.RGBAFormat,T.HalfFloatType)
 env.mapping=T.EquirectangularReflectionMapping
 env.needsUpdate=true
 scene.environment=env
 r.toneMapping=T.ACESFilmicToneMapping
 r.toneMappingExposure=.86

 scene.add(new T.HemisphereLight(0xfff6eb,0xb9c7ff,.38))
 for(const [x,y,z,rgb,i] of [[-4,7,4,0xffe3c5,2.36],[4,1,3,0xc1dfff,1.61],[-2,4,-3,0xffdda7,3.9],[1,3,0,0xffffff,.81]]){
  const l=new T.DirectionalLight(rgb,i*.65);l.position.set(x,y,z);scene.add(l)
 }
 const items=await Promise.all(setler.map(async d=>{
  const item=await zirhYukle(d.id)
  if(d.id==='ay_isigi'){
   item.prova=provaBasi()
   item.prova.position.y=-.039
   item.prova.scale.set(.92,1,.88)
   item.eklemler.head.add(item.prova)
  }
  const p=new T.Group();p.add(item.model);scene.add(p)
  item.model.position.y=-1.155
  return {...item,d,p}
 }))
 function pose(i,t=0,motion=false){
  if(items[i].prova)items[i].prova.visible=items[i].gruplar.helm[0].visible
  const a=items[i].eklemler,w=motion?Math.sin(t*3.6):0
  a.hips.position.y=1+.027*Math.abs(w)
  a.head.rotation.y=w*.11
  a.torso.rotation.y=.13*w
  for(const [s,k] of [[1,'R'],[-1,'L']]){
   a['arm'+k].rotation.set(-.04-.38*w*s,0,[.315,.26,.32,.29,.31,.27][i]*s)
   a['elbow'+k].rotation.x=-.116-.13*w*s
   a['leg'+k].rotation.set((i===5?.16:.39)*s*w,0,[.124,.086,.113,.089,.115,.076][i]*s)
   a['knee'+k].rotation.x=Math.max(0,s*w)*(i===5?.22:.55)
   if(i===0){
     a['elbow'+k].rotation.x-=s===-1?.37:.22
     a['arm'+k].rotation.z+=s*.028
     a['leg'+k].rotation.x+=s===-1?-.158:.062
     a['knee'+k].rotation.x+=s===-1?.158:.035
   }
  }
 }
 return {r,scene,c,items,pose}
}

// Koyu bronz prova başı yalnızca açık miğferleri atölyede göstermek için.
function provaBasi(){
 const profile=[[186,2,8,7],[187,5,10,6],[190,9,11,5],[194,11,12,4],[199,12.7,13,2.9],[204,13,13.7,2.2],[210,13,14,1],[214,10,11,0],[218,.1,.1,0]]
 const vertices=[],indices=[],colors=[],n=72
 const G=(x,s)=>Math.exp(-((x/s)**2))
 for(let i=0;i<=80;i++){
  const h=186+i*.4
  const j=profile.findIndex(row=>row[0]>=h),a=profile[Math.max(0,j-1)],b=profile[j]
  const [,width,depth,offset]=a.map((v,k)=>T.MathUtils.lerp(v,b[k],(h-a[0])/(b[0]-a[0]||1)))
  for(let l=0;l<n;l++){
   const t=l/n*2*Math.PI,x=Math.sin(t)*width,u=Math.abs(x),v=Math.cos(t)
   const socket=G(u-5.4,3.3)*G(h-201.2-.19*u,1.55)
   const lip=G(u,4.3)*G(h-192.6,.42)
   const nose=G(x,1.7)*G(h-199,4)*2.55+G(x,2.5)*G(h-196.85,1.36)*2.5
   const relief=nose-socket*2.2+G(u-6,4)*G(h-204-.27*u,1.8)*1.3+G(u-7,3.2)*G(h-198,2.8)*1.05+G(u,4.4)*G(h-192.6,1.4)*1.15-lip
   const shade=v>0?Math.max(.18,1-socket-.81*lip)*(.68+.32*G(h-195,6)):1
   colors.push(shade,shade,shade)
   vertices.push(x*.01,(h-195)*.01,(depth*v+offset+(v>0?relief:0))*.01)
   if(i){const k=i*n+l,m=i*n+(l+1)%n;indices.push(k-n,m-n,k,k,m-n,m)}
  }
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 mesh.setIndex(indices);mesh.computeVertexNormals()
 return new T.Mesh(mesh,new T.MeshStandardMaterial({color:0x60493f,roughness:.69,metalness:.3,vertexColors:true}))
}
