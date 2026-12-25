import {lugiasEfekti} from './lugias.js'
import {donukEfekti} from './donuk.js'
import {kanatEfekti} from './kanat.js'
import * as T from '../../../oyun-son/vendor/three/build/three.module.min.js'

const renk={zehir:0xff16b8,ates:0xff4805,elektrik:0x459dff,buz:0x49e3ff}
const parca={zehir:0,ates:1,elektrik:2,buz:3}
const ortak={transparent:true,depthWrite:false,blending:T.AdditiveBlending}

// Yollar santimetre cinsinden, silahın yerel koordinatlarında.
export function katman(d,ad,malzeme){
 if(d.file==='lugias'&&ad==='ates')return lugiasEfekti(malzeme)
 if(d.file==='donuk_dis'&&ad==='buz')return donukEfekti(d.paths)
 if(d.file==='kabuk_yayi'&&ad==='zehir')return kanatEfekti(d.paths)
 const root=new T.Group(), r=d.r/100, yay=d.type==='Yay'
 const yollar=d.paths.map(path=>new T.CurvePath())
 d.paths.forEach((path,i)=>{
   const pts=path.map(([x,y,z=0])=>new T.Vector3(x*.01,y*.01,z*.01))
   pts.slice(1).forEach((p,j)=>yollar[i].add(new T.LineCurve3(pts[j],p)))
 })
 let seed=321
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const n=yay?244:172
 const xyz=[],attr=[]
 for(let i=0;i<n;i++){
  const p=yollar[i%yollar.length].getPoint(rand())
  xyz.push(...p.toArray())
  attr.push(rand()*6.283,rand(),i<n*.14?0:i<n*.73?1:2)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('seed',new T.Float32BufferAttribute(attr,3))
 const uniforms={time:{value:0},rgb:{value:new T.Color(renk[ad])},size:{value:1},r:{value:r},mode:{value:parca[ad]},pull:{value:0}}
 const m=new T.ShaderMaterial({...ortak,uniforms,
 vertexShader:`
 uniform float time,size,r,mode,pull;
 attribute vec3 seed;
 varying float power,kind,age;
 void main(){
  kind=seed.z;
  bool fire=mode==1.,arc=mode==2.,ice=mode==3.;
  float speed=fire?1.42:arc?2.7:.63;
  age=fract(seed.x*3.1+time*(.5+seed.y*.7)*speed);
  float a=seed.x+time*(.88+seed.y)*(fire?.49:1.65);
  float fade=sin(age*3.14159);
  vec3 p=position;
  float t=min(1.,abs(p.y)/.62);
  p.x+=.18*pull*t*t;p.y*=1.-.048*pull*t;
  float radius=r*(.32+.75*seed.y);
  p.xz+=vec2(cos(a),sin(a))*radius*(kind<.5?.42:1.);
  float w=kind<.5?3.65:kind<1.5?(fire?1.42-.88*age:.96):ice?.41:arc?.36:fire?.19:.26;
  if(kind>.5){
   p.y+=r*age*(fire?(kind>1.5?2.07:1.4):ice?-1.:.82);
   p.x+=r*(.19*sin(7.*age+seed.x)+.14*age);
  }
  power=kind<.5?.17+.03*sin(time*4.+a):fade*(kind<1.5?(fire?.64:arc?.23:.41):1.15);
  float dalga=sin(time*3.7-17.*position.y+4.*position.x);
  power*=1.04+.29*dalga+.12*sin(time*6.1+position.y*14.);
  w*=1.+.11*dalga;
  vec4 v=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*v;
  gl_PointSize=max(1.,w*r*size*length(modelViewMatrix[0].xyz)*projectionMatrix[1][1]/gl_Position.w);
 }`,
 fragmentShader:`
 uniform vec3 rgb; uniform float mode,time;
 varying float power,kind,age;
 void main(){
  vec2 uv=gl_PointCoord*2.-1.;
  float l=length(uv);
  bool fire=mode==1.;
  if(kind>.5 && fire){uv.x*=1.4+.61*(1.-uv.y);uv.x+=sin(uv.y*3.+age*4.)*.17;}
  float f=max(0.,1.-length(uv));
  float k=f*f;
  if(kind>1.5){
   if(mode==0.) k=.58*(1.-smoothstep(.06,.22,abs(l-.68)))+.18*f;
   if(mode==2.) k=pow(f,3.)+f*(1.-smoothstep(.025,.12,min(abs(uv.x),abs(uv.y))));
   if(mode==3.){
    float a=atan(uv.x,uv.y)+time+age*4.;
    k=(1.-smoothstep(.09,.3,abs(sin(a*3.))*l))*f+f*f;
   }
  }
  vec3 hot=fire?vec3(1.,.78,.08):mode==0.?vec3(1.,.31,.95):vec3(.92,1.,1.);
  vec3 col=mix(rgb,hot,kind<.5?.025:kind>1.5?.76:(1.-age)*f);
  gl_FragColor=vec4(col,power*k);
 }`})
 const fx=new T.Points(g,m),buf=new T.Vector2()
 fx.frustumCulled=false;fx.renderOrder=6;root.add(fx)
 fx.onBeforeRender=renderer=>{uniforms.size.value=renderer.getDrawingBufferSize(buf).y*.5}
 let arcs,cube,frame=-1,oldPull=-1
 if(ad==='elektrik'){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(3*32*4*3),3).setUsage(T.DynamicDrawUsage))
   arcs=new T.LineSegments(geo,new T.LineBasicMaterial({...ortak,color:0xb0eeff}))
   arcs.frustumCulled=false;arcs.renderOrder=7;root.add(arcs)
 }
 function flash(t,pull){
  const f=Math.floor(t*12)
  if(frame===f&&oldPull===pull)return
  frame=f;oldPull=pull;seed=1+(f%17003)*771
  let n=0
  const pos=arcs.geometry.attributes.position
  const add=p=>pos.setXYZ(n++,p.x,p.y,p.z)
  for(let k=0;k<3;k++){
   const path=yollar[k%yollar.length],a=rand()*6.283
   let last
   for(let j=0;j<=32;j++){
    const u=j/32,v=a+u*6
    const p=path.getPoint(u)
    if(yay){let b=Math.min(1,Math.abs(p.y)/.62);p.x+=.18*pull*b*b;p.y*=1-.048*pull*b}
    p.x+=r*(Math.cos(v)+.56*(rand()-.5));p.y+=r*(rand()-.5)*.39;p.z+=r*(.71+Math.sin(v)*.61)
    if(last){add(last);add(p)}
    if(j%6===4){
      const q=p.clone();for(let i=0;i<4;i++){add(q);q.x+=r*(rand()-.48)*.69;q.y+=r*(rand()-.2)*.44;add(q)}
    }
    last=p
   }
  }
  arcs.geometry.setDrawRange(0,n);pos.needsUpdate=true
 }
 if(d.file==='kanatli_asa'){
   const geo=new T.BoxGeometry(.109,.109,.109)
   cube=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:0xffd689}))
   geo.dispose()
   cube.add(new T.Mesh(new T.OctahedronGeometry(.048),new T.MeshBasicMaterial({color:renk[ad]})))
   root.add(cube)
 }
 return {root,tick(t,pull=0){
   uniforms.time.value=t;uniforms.pull.value=pull
   if(arcs)flash(t,pull)
   if(cube){cube.position.y=1.023+.034*Math.sin(t*2.7);cube.rotation.set(t*.38,t*1.21,.36)}
 },dispose(){
   root.removeFromParent()
   root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 }}
}
