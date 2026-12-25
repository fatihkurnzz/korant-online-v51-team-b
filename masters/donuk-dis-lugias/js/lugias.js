import * as T from '../../../oyun-son/vendor/three/build/three.module.min.js'

// Dikişsiz akış alanı. İki kanalı tek örnekte okuyup hem alevin yönünü
// hem de kıvrımlardaki sıcaklık farkını hesaplıyoruz.
function akis(rand){
 const n=128,veri=new Uint8Array(n*n*2)
 for(let k=0;k<2;k++){
  const v=new Float32Array(n*n)
  for(let a=8;a<=64;a*=2){
   const d=Float32Array.from({length:a*a},()=>rand()-.5)
   const oku=(x,y)=>d[(y%a)*a+x%a]
   const lerp=(x,y,t)=>x+(y-x)*t*t*(3-2*t)
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const q=x*a/n,p=y*a/n,i=Math.floor(q),j=Math.floor(p)
    const l=lerp(oku(i,j),oku(i+1,j),q-i)
    const r=lerp(oku(i,j+1),oku(i+1,j+1),q-i)
    v[y*n+x]+=lerp(l,r,p-j)*8/a
   }
  }
  for(let i=0;i<v.length;i++)veri[2*i+k]=T.MathUtils.clamp(128+v[i]*177,0,255)
 }
 const t=new T.DataTexture(veri,n,n,T.RGFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.minFilter=t.magFilter=T.LinearFilter
 t.needsUpdate=true
 return t
}

// Malzemenin güç kontrolünü koruyup mızrak ucunda ve taşta alev ışığını taklit et.
// Aynı silahın Sade / Ateş geçişleri tek bir shader programını paylaşır.
const yansimalar=new WeakMap()
function korIsigi(m){
 if(!m)return null
 if(!yansimalar.has(m)){
  const parlaklik=m.onBeforeCompile,anahtar=m.customProgramCacheKey()
  const kor={value:-1}
  m.onBeforeCompile=(s,r)=>{
   parlaklik.call(m,s,r)
   s.uniforms.lugiasKor=kor
   s.vertexShader='varying vec3 yerel;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     yerel=position;
   `)
   s.fragmentShader='varying vec3 yerel;uniform float lugiasKor;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     if(lugiasKor>=0.){
       float h=yerel.y;
       float nabiz=.72+.28*sin(lugiasKor*3.14159265-10.*h);
       float uc=smoothstep(.635,.837,h);
       float altin=smoothstep(.105,.86,diffuseColor.r);
       float keskin=1.-smoothstep(.0005,.005,abs(yerel.z));
       float tas=smoothstep(.027,.031,abs(yerel.z));
       float ates=nabiz*(.19+.06*korantGuc);
       outgoingLight*=vec3(1.1,.712,.37);
       outgoingLight+=ates*(.125+uc)*altin*vec3(1.,.26,.012);
       outgoingLight+=ates*uc*(keskin*(1.15+altin)+.036)*vec3(1.85,.46,.031);
       outgoingLight+=ates*tas*vec3(1.68,.42,.006);
     }
     #include <opaque_fragment>
   `)
  }
  m.customProgramCacheKey=()=>anahtar+'-lugias-v1'
  m.needsUpdate=true
  yansimalar.set(m,kor)
 }
 return yansimalar.get(m)
}

export function lugiasEfekti(malzeme){
 const kor=korIsigi(malzeme)
 if(kor)kor.value=0
 let seed=667
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const root=new T.Group(),field=akis(rand),time={value:0}
 const base={transparent:true,depthWrite:false,blending:T.AdditiveBlending}
 const geo=new T.PlaneGeometry(.56,.806)
 geo.translate(0,1.047,0)
 const flame=new T.Mesh(geo,new T.ShaderMaterial({
  ...base,side:T.DoubleSide,forceSinglePass:true,premultipliedAlpha:true,uniforms:{field:{value:field},time},
  vertexShader:`
   varying vec2 xy;
   varying float side;
   void main(){
    // Alev mızrağın eksenine bağlıdır ve yandan bakıldığında kaybolmaz.
    vec3 axis=normalize(modelViewMatrix[1].xyz);
    vec3 right=vec3(axis.y,-axis.x,0.);
    float k=length(right);
    right=k>.001?right/k:vec3(1.,0.,0.);
    vec3 x=modelViewMatrix[0].xyz;
    float scale=length(x);
    side=abs(dot(right,x))/scale;
    vec4 p=modelViewMatrix*vec4(0.,position.y,0.,1.);
    p.xyz+=right*scale*position.x;
    xy=position.xy;
    // Eğik bakışta uzaktaki kanadın üstünü örtmeden alevi geride tut.
    vec4 clip=projectionMatrix*p;
    p.z-=scale*(.003+.122*sqrt(max(0.,1.-side*side)));
    vec4 back=projectionMatrix*p;
    clip.z=back.z*clip.w/back.w;
    gl_Position=clip;
   }`,
  fragmentShader:`
   varying vec2 xy;
   varying float side;
   uniform sampler2D field;
   uniform float time;
   vec2 f(vec2 p){return texture2D(field,p).rg-.5;}
   void main(){
    float y=xy.y;
    float t=time/6.;
    vec2 p=vec2(xy.x/(.74+.26*side),y);
    float x=abs(p.x);
    float r=(y-.925)*2.3;
    float h=clamp(r,0.,1.);
    float mask=1.-smoothstep(.805,1.,max(abs((y-.925)*1.918),x*3.58));
    mask*=smoothstep(.715,.8,y);
    if(mask<.001)discard;
    float pulse=sin(t*18.849556-r*8.);
    // Yavaş iç alev ve hızlı uç kıvrımları aynı döngüyü tamamlar.
    vec2 q=vec2(p.x*1.79,y*.684-t);
    vec2 a=f(q+vec2(.038*pulse,0.));
    vec2 b=f(q*2.+a*.22+vec2(.42,.37));
    vec2 w=.68*a+.32*b;
    vec2 s=q+vec2(.32,.15)*w;
    vec2 plume=f(vec2(s.x*1.8,s.y)+vec2(.7,.35));
    vec2 strand=f(vec2(s.x*4.2+plume.y*.15,s.y*2.-t)+w*.22);
    float hot=.49*plume.x+.26*strand.x+.16*b.x+.09*strand.y;
    float z=abs(p.x+(.063+.041*h)*w.x+.016*plume.y);
    float width=.16*(1.-.72*h)+.007*pulse;
    float radial=z/width;
    float trail=1.10-radial*.80-.45*h*h-.68*smoothstep(.994,1.428,y);
    trail-=1.05*(1.-smoothstep(.744,.973,y));
    float heat=trail+hot*1.05;
    float contact=exp(-34.*x)*smoothstep(.74,.88,y)*(1.-smoothstep(1.14,1.38,y));
    heat+=.32*contact;
    float curl=abs(plume.y+.26*strand.x+.15*b.y);
    float silk=(1.-smoothstep(0.,.061,curl));
    heat+=.098*silk*smoothstep(.08,.79,trail);
    vec3 c=vec3(smoothstep(.02,.56,heat),smoothstep(.25,1.025,heat),.34*smoothstep(.74,1.22,heat));
    c+=vec3(.14,.026,.001)*exp(-radial*radial)*smoothstep(.7,.94,y)*(1.-h);
    c+=vec3(.39,.24,.084)*silk*smoothstep(.065,.53,heat);
    float glint=exp(-75.*x)*smoothstep(.99,1.22,y)*(1.-smoothstep(1.2,1.395,y));
    c+=vec3(.87,.26,.02)*glint;
    float ince=1.-smoothstep(.0,.047,abs(sin(12.*plume.y+4.*w.y+2.*a.x)));
    float dis=exp(-3.6*abs(radial-1.17))*smoothstep(.75,.94,y)*(1.-smoothstep(.98,1.36,y));
    c+=vec3(.86,.093,.001)*dis*(.58*silk+.23+ince*.3)*smoothstep(-.31,.12,heat);
    float taper=1.-smoothstep(1.351,1.419,y);
    float flicker=.55+.45*sin(t*18.849556-r*3.6);
    c+=vec3(.91,.255,.018)*smoothstep(1.096,1.279,y)*taper*exp(-x*103.)*(.31+.69*flicker);
    float spark=1.-smoothstep(.0,.056,abs(.55*strand.y+plume.x));
    c+=vec3(.16,.14,.085)*spark*smoothstep(.39,.69,heat);
    gl_FragColor=mask*vec4(c,min(1.,c.r));
   }`
 }))
 root.add(flame)
 const dots=[],attrs=[]
 for(let i=0;i<49;i++){
  const dir=i%2===0?-1:1
  dots.push(dir*(.043+.078*rand()),.78+.36*rand(),(rand()-.5)*.125)
  attrs.push(rand(),rand(),dir,rand())
 }
 const points=new T.BufferGeometry()
 points.setAttribute('position',new T.Float32BufferAttribute(dots,3))
 points.setAttribute('spark',new T.Float32BufferAttribute(attrs,4))
 const size={value:1},buf=new T.Vector2()
 const embers=new T.Points(points,new T.ShaderMaterial({
  ...base,uniforms:{size,time},
  vertexShader:`
   uniform float time,size;
   attribute vec4 spark;
   varying vec2 dir;
   varying float fade;
   void main(){
    float phase=time*1.04719755;
    float age=fract(spark.x+time*(3.+floor(3.*spark.w))/6.);
    float drift=phase*3.+spark.y*6.28318;
    vec3 p=position;
    p.y+=age*(.134+.17*spark.y);
    p.x+=age*spark.z*(.058+.057*spark.w)+.019*sin(drift);
    p.z+=.071*cos(drift);
    vec2 d=(modelViewMatrix*vec4(.27*cos(drift),1.,-.42*sin(drift),0.)).xy;
    dir=length(d)>.00001?normalize(d):vec2(0.,1.);
    fade=smoothstep(0.,.19,age)*(1.-smoothstep(.52,1.,age));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=max(2.5,(.011+.022*spark.w)*length(modelViewMatrix[0].xyz)*size*projectionMatrix[1][1]/gl_Position.w);
   }`,
  fragmentShader:`
   varying vec2 dir;
   varying float fade;
   void main(){
    vec2 q=gl_PointCoord*vec2(2.,-2.)+vec2(-1.,1.);
    float a=dot(q,dir),b=dot(q,vec2(-dir.y,dir.x));
    float s=exp(-18.*a*a-124.*b*b);
    float h=exp(-5.*dot(q,q));
    gl_FragColor=vec4(vec3(1.,.39*s,.052),fade*(s*1.55+.18*h));
   }`
 }))
 embers.onBeforeRender=r=>{size.value=.5*r.getDrawingBufferSize(buf).y}
 embers.frustumCulled=false
 root.add(embers)
 return {root,tick(t){time.value=t%6;if(kor)kor.value=time.value},dispose(){
   if(kor)kor.value=-1
   root.removeFromParent()
   for(const o of [flame,embers]){o.geometry.dispose();o.material.dispose()}
   field.dispose()
 }}
}
