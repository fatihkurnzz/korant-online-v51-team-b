import * as T from '../../../oyun-son/vendor/three/build/three.module.min.js'

// Merkezler parçanın kendi koordinatlarında (metre). Son değer sıcak metal,
// safir veya göz aralığı için sırasıyla 0, 1 ve 2'dir.
const noktalar=[
 ["head", 0.0, 0.14, 0.2236, 0],
 ["head", -0.0799, 0.054, 0.2039, 2],
 ["head", 0.0799, 0.054, 0.2039, 2],
 ["torso", 0.0, 0.5007, 0.2873, 1],
 ["hips", 0.0, 0.1327, 0.2661, 1],
 ["armL", 0.0692, -0.0603, 0.242, 1],
 ["armL", -0.2221, 0.0449, 0.0978, 0],
 ["armL", -0.3033, -0.4693, 0.0587, 0],
 ["armR", -0.0692, -0.0603, 0.242, 0],
 ["armR", 0.2221, 0.0449, 0.0978, 0],
 ["armR", 0.3033, -0.4693, 0.0587, 0],
 ["kneeL", 0.0038, 0.0, 0.1912, 1],
 ["kneeR", -0.0038, 0.0, 0.1912, 1],
 ["elbowL", -0.1306, -0.3814, 0.104, 0],
 ["elbowR", 0.1306, -0.3814, 0.104, 0]
]

export function penceIsigi(parcalar){
 const merkezler=noktalar.map(([eklem,x,y,z,tip])=>({
   parca:parcalar.find(m=>m.userData.joint===eklem && m.userData.slot!=='cape'),
   konum:new T.Vector3(x,y,z),tip
 }))
 const g=new T.BufferGeometry()
 const izler=[],nitelik=[]
 merkezler.forEach(({tip},i)=>{
   const n=tip===2 ? 1 : tip===1 ? 7 : 10
   for(let j=0;j<n;j++){
     izler.push(i)
     nitelik.push(tip,j,((j*71+i*47)%101)/101,i*.71)
   }
 })
 const xyz=new T.BufferAttribute(new Float32Array(izler.length*3),3).setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',xyz)
 g.setAttribute('isaret',new T.Float32BufferAttribute(nitelik,4))
 const uniforms={saat:{value:0},kuvvet:{value:0},boy:{value:1}}
 const m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
     attribute vec4 isaret;
     uniform float saat,kuvvet,boy;
     varying vec3 renk;
     varying float guc,yildiz;
     void main(){
       if(position.y < -500.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
       vec3 p=position;
       float tip=isaret.x,seed=isaret.z;
       float faz=saat*3.14159;
       float dalga=pow(.5+.5*cos(faz-isaret.w-3.*p.y),4.);
       renk=tip==1.?vec3(.08,.67,1.):vec3(1.,.46,.09);
       float cap=(tip==2.?.089:tip==1.?.34:.254)*(.81+.33*dalga);
       yildiz=tip==2.?0.:.4+1.36*dalga;
       guc=kuvvet*(.29+.53*dalga);
       if(isaret.y>0.){
          float t=fract(seed+saat*(.5+.5*step(.45,seed)));
          float a=seed*25.+faz;
          p+=vec3(.063*sin(a),.18+.1*seed,.066*cos(a))*t;
          guc=kuvvet*.85*sin(3.14159*t);
          cap=.015+.026*seed;
          yildiz=.41;
       }
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
       gl_PointSize=max(1.,cap*boy*length(modelViewMatrix[0].xyz)*projectionMatrix[1][1]/gl_Position.w);
     }`,
   fragmentShader:`
     varying vec3 renk;
     varying float guc,yildiz;
     void main(){
       vec2 q=abs(gl_PointCoord*2.-1.);
       float d=dot(q,q);
       if(d>=1.)discard;
       float isik=exp(-6.*d)*(1.-d)+2.6*exp(-110.*d)+yildiz*exp(-55.*min(q.x,q.y))*pow(1.-d,4.);
       gl_FragColor=vec4(renk+vec3(.15,.29,.25)*min(1.,isik*.43),min(1.,isik*guc));
     }`
 })
 const root=new T.Points(g,m),ters=new T.Matrix4(),v=new T.Vector3(),boyut=new T.Vector2()
 root.name='Altın Pençe · Işık'
 root.frustumCulled=false
 root.renderOrder=6
 // Eklem ve parça görünürlüğünü sahne matrisleri güncellendikten sonra oku.
 // Parçalar başka bir karaktere bağlandığında da aynı noktalar geçerlidir.
 root.onBeforeRender=renderer=>{uniforms.boy.value=renderer.getDrawingBufferSize(boyut).y*.5}
 // Three.js GPU özniteliklerini onBeforeRender çağrısından önce yükler.
 // Bu yüzden her karenin konumlarını tick sırasında yerel matrislerden kur.
 function konumlariGuncelle(){
   root.updateWorldMatrix(true,false)
   ters.copy(root.matrixWorld).invert()
   let onceki=-1
   for(let i=0;i<izler.length;i++){
     const k=izler[i]
     if(k!==onceki){
       const {parca,konum}=merkezler[k]
       if(parca.visible){parca.updateWorldMatrix(true,false);v.copy(konum).applyMatrix4(parca.matrixWorld).applyMatrix4(ters)}
       else v.set(0,-1000,0)
       onceki=k
     }
     xyz.setXYZ(i,v.x,v.y,v.z)
   }
   xyz.needsUpdate=true
 }
 return {root,
   guc(seviye){root.visible=seviye>=7;if(root.visible)konumlariGuncelle();uniforms.kuvvet.value=root.visible?(seviye-6)*.25:0},
   tick(t){uniforms.saat.value=t;if(root.visible)konumlariGuncelle()},
   dispose(){root.removeFromParent();g.dispose();m.dispose()}
 }
}
