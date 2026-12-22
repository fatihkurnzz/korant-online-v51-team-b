import * as T from '../../../oyun-son/vendor/three/build/three.module.min.js'

// Her kanadın dış ve iç hatları, aşağıdan yukarıya santimetre cinsinden.
export function ayazEfekti(yollar){
 const xyz=[],data=[]
 let seed=4837
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const nokta=(p,tip,u=0,v=0)=>{
   xyz.push(p.x,p.y,p.z)
   data.push(tip,u,v,random())
 }
 yollar.forEach((path,i)=>{
   const dis=i%2===0
   const hat=new T.CatmullRomCurve3(path.map(([x,y,z])=>new T.Vector3(.01*x,.01*y,.01*z)))
   const n=Math.ceil(hat.getLength()/.0085)
   for(let j=0;j<=n;j++){
     const p=hat.getPointAt(j/n)
     for(const taraf of [1,-1]){
       const q=p.clone()
       if(taraf<0)q.z=.05
       nokta(q,0,j/n,dis?1:0)
     }
   }
   if(dis){
     for(let j=0;j<71;j++)nokta(hat.getPointAt(random()),1,random(),random())
     for(let j=0;j<=n;j+=3)nokta(hat.getPointAt(j/n),2,j/n)
     for(const [x,y,z] of path.filter((p,k)=>[0,7,10].includes(k)))
       nokta(new T.Vector3(.01*x,.01*y,.01*z),3,y*.011,0)
   }
 })
 for(const s of [-1,1]){
   for(const [x,y,z,r] of [[16.74,10.84,13.39,1],[10.57,-10.69,12.43,.76],[0,s*9,10.68,.64]])
     nokta(new T.Vector3(.01*x*s,.01*y,.01*z),3,y*.011,r)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('param',new T.Float32BufferAttribute(data,4))
 const uniforms={time:{value:0},size:{value:1}}
 const m=new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    uniform float time,size;
    attribute vec4 param;
    varying float glow,star,core,snow,rot;
    varying vec3 tint;
    void main(){
      float kind=param.x,u=param.y,k=param.z,r=param.w;
      float phase=time*2.0943951;
      float sweep=pow(.5+.5*cos(phase-5.8*u+.55*k),6.);
      vec3 p=position;
      float w;
      core=0.;star=0.;snow=0.;rot=0.;
      if(kind==0.){
        w=.066+.046*sweep+.016*k;
        glow=(.024+.082*sweep)*(.62+.52*k);
        tint=mix(vec3(.061,.36,1.),vec3(.11,.96,1.),sweep);
        core=.26*sweep;
      }else if(kind==1.){
        // Kırağı kanatlardan kopup hafifçe savrulur.
        float age=fract(81.*r+time*(1.+floor(k*3.))/3.);
        float a=phase+u*6.283;
        p.x+=sign(p.x)*age*(.088*u+.04*sin(a+age*3.));
        p.y-=age*(.047+.089*k);
        p.z+=.061*cos(a)+.022*sin(phase*2.);
        w=(.007+.017*r)*(.78+.22*sin(a));
        glow=sin(3.14159*age)*(.55+.4*k);
        snow=step(.72,r);
        rot=a+age*2.;
        core=1.9;
        tint=mix(vec3(.18,.67,1.),vec3(.82,1.,1.),k);
      }else if(kind==2.){
        p.x+=sign(p.x)*(.017+.014*sin(19.*u+phase));
        p.z+=.023*cos(19.*u+phase);
        w=.099+.038*sin(11.*u-phase*2.);
        tint=vec3(.035,.58,1.);
        glow=.056+.101*sweep;
      }else{
        float pulse=pow(.5+.5*cos(phase-8.*u),4.);
        w=(.105+.073*k)*(.76+.35*pulse);
        glow=.32+.33*pulse;
        star=.25+1.65*pulse;
        core=1.55+.51*pulse;
        tint=vec3(.16+.48*pulse,.81,1.);
      }
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      gl_PointSize=max(1.,w*size*projectionMatrix[1][1]*length(modelViewMatrix[0].xyz)/gl_Position.w);
    }`,
   fragmentShader:`
    varying float glow,star,core,snow,rot;
    varying vec3 tint;
    void main(){
      vec2 q=gl_PointCoord*2.-1.;
      float d=dot(q,q);
      if(d>=1.)discard;
      float rays=star*exp(-58.*min(abs(q.x),abs(q.y)))*pow(1.-d,3.);
      float light=exp(-6.*d)*(1.-d)+core*exp(-132.*d)+rays*1.8;
      if(snow>.5){
        float a=atan(q.y,q.x+.0001)+rot;
        float arm=abs(sin(a*3.))*sqrt(d);
        light+=1.3*(1.-smoothstep(.034,.15,arm))*(1.-d);
      }
      gl_FragColor=vec4(tint+vec3(.27,.14,.1)*min(light*.4,1.),clamp(glow*light,0.,1.));
    }`
 })
 const root=new T.Points(g,m),buf=new T.Vector2()
 root.frustumCulled=false
 root.renderOrder=6
 root.onBeforeRender=r=>{uniforms.size.value=r.getDrawingBufferSize(buf).y*.5}
 return {root,tick(t){uniforms.time.value=t},
   dispose(){root.removeFromParent();g.dispose();m.dispose()}}
}
