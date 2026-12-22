import * as T from '../../../oyun-son/vendor/three/build/three.module.min.js'

// Tek çizim çağrısı. İki yüzdeki ışıklar, kaburgalarla aynı Bézier eğrilerini izler.
export function kanatEfekti(yollar){
 const xyz=[],ozellik=[]
 let seed=9257
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 function ekle(x,y,z,tip,u=0,v=0){
   xyz.push(x,y,z)
   ozellik.push(tip,u,v,random())
 }
 for(const [i,path] of yollar.entries()){
   const k=i%8, kucuk=k>=5
   const egri=new T.CubicBezierCurve(...path.map(([x,y])=>new T.Vector2(x*.01,y*.01)))
   const n=Math.ceil(egri.getLength()/.014)
   for(let j=1;j<=n;j++){
     const u=j/n,{x,y}=egri.getPointAt(u)
     for(const s of [-1,1]){
       ekle(x,y,s*(kucuk?.013:.018),0,u,k)
       if(j===n)ekle(x,y,s*.004,3,u,k)
     }
   }
   for(let j=0;j<9;j++){
     const u=random(),{x,y}=egri.getPointAt(u)
     ekle(x,y,random()*.07-.035,1,u,k)
   }
 }
 for(const s of [-1,1])for(const f of [-1,1]){
   ekle(-.15,.3048*s,.034*f,2)
   ekle(-.005,.106*s,.034*f,2,1)
 }
 // Okun ekseni yerel -X. İki tüy ve dört mahmuz her açıdan okunur.
 for(let i=0;i<=220;i++)ekle(0,0,0,4,i/210)
 for(const s of [-1,1]){
   for(let i=0;i<=43;i++){
     const u=i/43,b=.043*u*(1.41-.41*u)*s
     const width=Math.sin(Math.PI*u)
     ekle(0,b,0,5,1-.155*u,width)
     ekle(0,b,0,5,1-.155*u+.018*width,width*.62)
     ekle(0,0,b*.64,5,1-.155*u,width*.46)
     ekle(0,.029*s*u,0,5,.18-.14*u,width*.78)
     ekle(0,.02*s*u,0,5,.13-.095*u,width*.5)
   }
   for(let i=0;i<=108;i++)ekle(0,s,0,7,i/108)
 }
 for(let j=0;j<86;j++)ekle(0,0,0,6,random(),random())
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('param',new T.Float32BufferAttribute(ozellik,4))
 const uniforms={time:{value:0},size:{value:1},pull:{value:0}}
 const m=new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    attribute vec4 param;
    uniform float time,size,pull;
    varying vec3 tint;
    varying float glow,star,core;
    void main(){
      float kind=param.x,u=param.y,k=param.z,r=param.w;
      vec3 p=position;
      float w,phase=time*3.141593;
      float pulse=.5+.5*sin(phase);
      star=0.;core=0.;
      if(kind<4.){
        // GLB içindeki Ger ile aynı bükülme, kiriş yuvası 64,54 cm.
        float t=min(1.,abs(p.y)/.6454);
        p.x+=.18*pull*t*t;
        p.y*=1.-.048*pull*t;
        float wave=pow(.5+.5*cos(phase-5.8*u-.18*k),7.);
        bool mini=k>=5.;
        if(kind==0.){
          w=(mini?.089:.141)*(.89+.26*wave+.24*pull);
          tint=mix(vec3(.72,.033,1.),vec3(1.,.012,.29),mini?.94:.36+.27*sin(phase-4.*u));
          glow=(.024+.037*pulse+.082*wave+.049*pull)*smoothstep(0.,.32,u);
          core=.38*wave;
        }else if(kind==1.){
          float a=fract(r*71.+time*(.5+.5*step(.63,r)));
          float q=6.283*r+phase;
          p+=vec3(.076*cos(q)+.04*sin(q*3.),.15*sign(p.y),.078*sin(q))*a;
          w=.008+.024*r;
          glow=sin(3.14159*a)*(.47+.48*pull);
          tint=mix(vec3(1.,.12,.68),vec3(1.,.66,.2),step(.5,r));
          star=step(.78,r);core=2.;
        }else if(kind==2.){
          float beat=.5+.5*sin(phase-u*1.6);
          w=(.21-.054*u)*(1.+.16*beat+.18*pull);
          tint=vec3(1.,.19+.24*beat,.052);
          glow=.53+.28*beat+.28*pull;
          star=.65+.55*beat;core=4.;
        }else{
          w=.108+.04*pull;
          wave=pow(.5+.5*cos(phase-1.12*k),10.);
          tint=mix(vec3(1.,.06,.54),vec3(1.,.68,.2),wave);
          glow=.105+.59*wave+.146*pull;
          star=wave;core=2.;
        }
      }else{
        float charge=smoothstep(.005,.29,pull);
        float nock=.25+.37*pull;
        float flame=.5+.5*sin(32.*u-4.*phase);
        // Ok kirişin merkezine oturur, kabzanın yanından geçer.
        p+=vec3(nock-u,0.,.024*u/nock);
        tint=vec3(1.,.29+.11*flame,.042);
        if(kind==4.){
          w=(.107+.042*pull+.022*flame)*(.53+.47*sin(u*3.14159));
          w*=1.-.97*smoothstep(.83,1.055,u);
          glow=.21+.078*pull;
          core=2.4;
        }else if(kind==5.){
          w=.009+(.027+.012*pull)*k;
          glow=.38;core=3.;
          tint.g+=.095;
        }else if(kind==7.){
          float a=13.*u-2.*phase;
          float radius=(.021+.026*pull)*sin(u*3.14159);
          p+=position.y*vec3(0.,radius*cos(a),radius*sin(a))-position;
          w=.032+.012*flame;
          glow=(.125+.095*flame)*pull;
          tint=vec3(1.,.23,.011);core=1.15;
        }else{
          float a=fract(r+time*1.5);
          float q=k*6.283+phase;
          p+=vec3(-.106,.059*cos(q),.059*sin(q))*a;
          w=.014+.015*k;
          glow=.9*sin(a*3.14159);
          tint.g+=.17;core=1.8;
        }
        glow*=charge;
        if(pull<=.005){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
      }
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      gl_PointSize=max(1.,w*size*projectionMatrix[1][1]*length(modelViewMatrix[0].xyz)/gl_Position.w);
    }`,
   fragmentShader:`
    varying vec3 tint;
    varying float glow,star,core;
    void main(){
      vec2 q=abs(gl_PointCoord*2.-1.);
      float d=dot(q,q);
      if(d>=1.)discard;
      float rays=star*exp(-46.*min(q.x,q.y))*pow(1.-d,4.);
      float light=glow*(exp(-6.*d)*(1.-d)+core*exp(-128.*d)+rays*2.);
      gl_FragColor=vec4(tint+vec3(.05,.23,.31)*min(light,1.),min(light,1.));
    }`
 })
 const root=new T.Points(g,m),buf=new T.Vector2()
 root.frustumCulled=false
 root.onBeforeRender=renderer=>{uniforms.size.value=renderer.getDrawingBufferSize(buf).y*.5}
 return {root,tick(t,pull=0){uniforms.time.value=t;uniforms.pull.value=pull},
   dispose(){root.removeFromParent();g.dispose();m.dispose()}}
}
