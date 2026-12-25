import * as T from '../../../oyun-son/vendor/three/build/three.module.min.js'

// Yerel XY düzleminde iki kesici ağza olan uzaklığı önceden hesapla.
// Bu maske sap ve elin ortasını açık tutar. Dokular yalnızca efekt seçilince üretilir.
function mesafe(yollar){
 const n=256,veri=new Uint8Array(n*n)
 veri.fill(255)
 for(const yol of yollar)for(let i=1;i<yol.length;i++){
   const [x,y]=yol[i-1],[a,b]=yol[i],dx=a-x,dy=b-y
   const u=X=>(X+50)*n*.01,v=Y=>(Y+43)*n*.01
   const minX=Math.max(0,Math.floor(u(Math.min(x,a)-21))),maxX=Math.min(n-1,u(Math.max(x,a)+21))
   const minY=Math.max(0,Math.floor(v(Math.min(y,b)-21))),maxY=Math.min(n-1,v(Math.max(y,b)+21))
   for(let j=minY;j<=maxY;j++)for(let k=minX;k<=maxX;k++){
     const X=(k+.5)*100/n-50-x,Y=(j+.5)*100/n-43-y
     const t=T.MathUtils.clamp((X*dx+Y*dy)/(dx*dx+dy*dy||1),0,1)
     const d=Math.sqrt((X-t*dx)**2+(Y-t*dy)**2)
     veri[n*j+k]=Math.min(veri[n*j+k],d*12.75)
   }
 }
 const harita=new T.DataTexture(veri,n,n,T.RedFormat)
 harita.magFilter=harita.minFilter=T.LinearFilter
 harita.needsUpdate=true
 return harita
}

export function donukEfekti(yollar){
 const root=new T.Group(),time={value:0},size={value:1},buf=new T.Vector2()
 let seed=4069
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const alan=mesafe(yollar)
 const noise=new T.DataTexture(Uint8Array.from({length:128*128},()=>rand()*256),128,128,T.RedFormat)
 noise.magFilter=noise.minFilter=T.LinearFilter
 noise.wrapS=noise.wrapT=T.RepeatWrapping
 noise.needsUpdate=true
 const temel={depthWrite:false,transparent:true,blending:T.AdditiveBlending}
 // Karşılıklı iki sis katmanı ve aralarındaki daha parlak soğuk çekirdek.
 const v=[],uv=[],ind=[]
 for(const z of [-.022,0,.022]){
   const n=v.length/3
   for(const [x,y] of [[0,0],[1,0],[1,1],[0,1]]){v.push(x-.5,y-.43,z);uv.push(x,y)}
   ind.push(n,n+1,n+2,n,n+2,n+3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ind)
 const sis=new T.Mesh(geo,new T.ShaderMaterial({...temel,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{time,alan:{value:alan},noiseMap:{value:noise}},
  vertexShader:`
   varying vec2 coord;
   varying float layer;
   void main(){
     coord=uv;
     layer=position.z/.022;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform float time;
   uniform sampler2D noiseMap,alan;
   varying vec2 coord;
   varying float layer;
   float n(vec2 p){
     vec2 f=fract(p);
     return texture2D(noiseMap,(floor(p)+f*f*(3.-2.*f)+.5)/128.).r;
   }
   float cloud(vec2 p){
     return .51*n(p)+.27*n(p*2.07+7.)+.15*n(p*4.21+54.)+.07*n(p*8.9);
   }
   void main(){
     float d=texture2D(alan,coord).r;
     if(d>.99)discard;
     float a=time*1.04719755;
     vec2 wind=vec2(cos(a),sin(a));
     vec2 q=coord*vec2(14.,6.)+layer*3.1;
     vec2 distort=vec2(cloud(q+wind),cloud(q+17.-wind))-.5;
     vec2 p=q+2.8*distort+wind*1.44;
     float w=cloud(p);
     float r=cloud(p*1.95+2.*wind);
     float wave=.5+.5*cos(a*3.-13.*coord.y+layer);
     float m=texture2D(alan,coord+distort*vec2(.15,.14)-vec2(0.,.022*wave)).r;
     float haze=(1.-smoothstep(.06,.86,m))*(.48+.47*wave)*smoothstep(.14,.84,w*.69+r*.31);
     float line=exp(-12.*d)*(.71+.28*wave);
     float fade=smoothstep(0.,.11,min(coord.y,1.-coord.y))*(1.-smoothstep(.81,.99,d));
     float k=mix(1.18,.43,abs(layer))*fade;
     vec3 tint=mix(vec3(.01,.58,.79),vec3(.14,1.,.96),w);
     gl_FragColor=vec4(tint+line*vec3(.38,.2,.14),clamp(k*(.69*haze+.48*line),0.,1.));
   }`
 }))
 root.add(sis)
 // Kenarı takip eden ışık, geriye savrulan kırağı ve uçtaki iki odak.
 const xyz=[],attr=[]
 function put(p,kind,u){
   xyz.push(p.x,p.y,p.z)
   attr.push(kind,u,rand(),rand())
 }
 for(const yol of yollar){
   const pts=yol.map(([x,y])=>new T.Vector3(x*.01,y*.01,0))
   const curve=new T.CurvePath()
   for(let i=1;i<pts.length;i++)curve.add(new T.LineCurve3(pts[i-1],pts[i]))
   for(let j=0;j<160;j++){
     const u=j/160,p=curve.getPoint(u)
     put(p,0,u)
     if(j%2===0)put(curve.getPoint(rand()),1,rand())
   }
   put(pts[0],2,0)
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 mesh.setAttribute('param',new T.Float32BufferAttribute(attr,4))
 const pts=new T.Points(mesh,new T.ShaderMaterial({...temel,uniforms:{time,size},
  vertexShader:`
   attribute vec4 param;
   uniform float time,size;
   varying float hue,k,kind;
   void main(){
     vec3 p=position;
     kind=param.x;
     float a=time*1.04719755;
     float w=.5+.5*cos(a*3.-param.y*12.566);
     float cap;
     hue=w;
     if(kind==0.){
       cap=.071+.034*w;
       k=.14+.105*w;
     }else if(kind==1.){
       float t=fract(param.z+time*(.5+.5*step(.54,param.w)));
       p.y-=t*(.066+.09*param.w);
       p.x+=.092*sin(6.283*param.w+a)*t;
       p.z+=.079*sin(a*2.+param.z*6.283);
       cap=.006+.012*param.w;
       k=sin(3.14159*t)*(.3+.5*param.w);
     }else{
       cap=.192+.054*w;k=.67;
     }
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     gl_PointSize=max(1.,cap*size*length(modelViewMatrix[0].xyz)*projectionMatrix[1][1]/gl_Position.w);
   }`,
  fragmentShader:`
   varying float hue,k,kind;
   void main(){
     vec2 q=gl_PointCoord*2.-1.;
     float d=dot(q,q);
     if(d>=1.)discard;
     float l=exp(-6.*d)*(1.-d);
     if(kind>1.5)l+=1.45*exp(-72.*d);
     else if(kind>.5)l+=1.24*exp(-29.*d);
     vec3 c=mix(vec3(.02,.81,1.),vec3(.35,1.,.94),hue);
     gl_FragColor=vec4(c+vec3(.18,.04,.1)*l,min(1.,k*l));
   }`
 }))
 pts.frustumCulled=false
 pts.renderOrder=7
 pts.onBeforeRender=r=>{size.value=r.getDrawingBufferSize(buf).y*.5}
 root.add(pts)
 return {root,tick(t){time.value=t},dispose(){
   root.removeFromParent()
   for(const m of [pts,sis]){m.geometry.dispose();m.material.dispose()}
   noise.dispose();alan.dispose()
 }}
}
