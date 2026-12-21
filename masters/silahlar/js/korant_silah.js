import {parlaklik} from '../../ortak/parlaklik.js';
import * as T from '../../../oyun-son/vendor/three/build/three.module.min.js';
import {GLTFLoader} from '../../../oyun-son/vendor/three/addons.js';

export const silahlar = {
 'w:dagger:5': {file:'egri_hancer', name:'Eğri Hançer', type:'dagger', L:.595, bottom:.120, color:0xd419ff},
 'w:mace2:7:1': {file:'ocak_yaran', name:'Ocak Yaran Gürz', type:'mace2', L:1.234, bottom:.314, color:0xff5106},
 'u:korasa': {file:'kor_asasi', name:'Kor Asası', type:'staff', L:1.576, bottom:.436, color:0xff4805}
};
// Yerel +Y. Tek çizim çağrısı, her silaha ait ayrı parçacık katmanı.
export function efekt(id){
 const D=silahlar[id], purple=D.type==='dagger', staff=D.type==='staff';
 const n=purple?135:185, xyz=new Float32Array(3*n), attr=new Float32Array(3*n);
 let seed=531,rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<n;i++) {
  const t=rand(),a=6.283*rand(),q=rand();
  const x=purple?-.065+.119*t*t:staff?.06*Math.sin(4*t):-.259+.492*t;
  const y=purple?.137+.29*t:staff?.56+.49*t:.666+.05*Math.sin(4*t);
  xyz.set([x,y,0],3*i);attr.set([a,q,i<13?0:i<n*.76?1:2],3*i);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('seed',new T.BufferAttribute(attr,3));
 const m=new T.ShaderMaterial({
  uniforms:{time:{value:0},rgb:{value:new T.Color(D.color)},size:{value:1},r:{value:purple?.064:staff?.125:.15},plasma:{value:purple?1:0}},
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
  uniform float time,size,r,plasma;
  attribute vec3 seed;
  varying float power,kind,age;
  void main(){
   kind=seed.z;
   age=fract(seed.x*3.1+time*(.66+seed.y*.8));
   float a=seed.x+time*(.95+seed.y)*mix(.42,2.4,plasma);
   float fade=sin(age*3.14159);
   vec3 p=position;
   float w=kind<.5?3.7:kind<1.5?(1.21-.72*age):.14;
   float radius=r*(.34+.65*seed.y);
   p.xz+=vec2(cos(a),sin(a))*radius*(kind<.5?.35:1.);
   if(kind>.5){
    p.y+=r*age*(kind>1.5?2.35:1.34);
    p.x+=r*(.24*sin(7.*age+seed.x)+.23*age);
   }
   power=kind<.5?.24+.05*sin(time*4.+a):fade*(kind<1.5?.54:1.4);
   vec4 v=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*v;
   gl_PointSize=max(1.,w*r*size*length(modelViewMatrix[0].xyz)*projectionMatrix[1][1]/gl_Position.w);
  }`,
  fragmentShader:`
  uniform vec3 rgb; uniform float plasma;
  varying float power,kind,age;
  void main(){
   vec2 uv=gl_PointCoord*2.-1.;
   uv.x*=kind<.5?1.:mix(1.65,1.,plasma);
   float f=max(0.,1.-length(uv));
   vec3 hot=mix(vec3(1.,.65,.08),vec3(1.,.26,.95),plasma);
   vec3 col=mix(rgb,hot,kind<.5?.02:(1.-age)*f);
   gl_FragColor=vec4(col,power*f*f);
  }`
 });
 const fx=new T.Points(g,m);fx.name='Korant FX';fx.frustumCulled=false;fx.renderOrder=6;
 fx.onBeforeRender=renderer=>{m.uniforms.time.value=performance.now()*.001;m.uniforms.size.value=renderer.getDrawingBufferSize(new T.Vector2()).y*.5;};
 return fx;
}
export async function silahYukle(id,{elde=true,parlama=true,arti=5,veri=null}={}){
 const D=silahlar[id],loader=new GLTFLoader();
 const gl=veri?await loader.parseAsync(veri,''):await loader.loadAsync(new URL('../models/items/'+D.file+'.glb',import.meta.url).href);
 const model=gl.scene, guc=parlaklik(model,arti), fx=efekt(id);model.add(fx);fx.visible=parlama;
 if(elde&&D.type!=='staff'){model.rotateX(Math.PI/2);model.rotateOnWorldAxis(new T.Vector3(0,0,1),Math.PI/2);}
 return {model,fx,guc,dispose(){
  model.removeFromParent();model.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});
 }};
}
