// GLTFLoader tarafından yeni açılan modele, FX eklenmeden önce uygulanır.
// Mevcut MeshStandardMaterial dokusunu korur. Işıma katsayıları lineer uzaydadır.
export const yuvalar = ['helm','chest','legs','gloves','boots']
const sinir = p => Math.min(10,Math.max(0,Number(p)||0))
export function zirhArtisi(parcalar){
 return yuvalar.reduce((sum,k)=>sum+sinir(parcalar?.[k]?.p??parcalar?.[k]),0)/yuvalar.length
}
export function parlaklik(root,baslangic=5){
 const mats=new Set()
 root.traverse(o=>{
  if(o.isMesh)for(const m of [o.material].flat())if(m?.isMeshStandardMaterial)mats.add(m)
 })
 const seviye={value:0}, ton={value:[1,1,1]}
 for(const m of mats){
  m.onBeforeCompile=shader=>{
   shader.uniforms.korantGuc=seviye
   shader.uniforms.korantTon=ton
   shader.fragmentShader='uniform float korantGuc;\nuniform vec3 korantTon;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float p = korantGuc;
    float enerji = p<7. ? 0. : (p-6.)*.25;
    float kenar = pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.45);
    float maske = smoothstep(.018,.55,dot(diffuseColor.rgb,vec3(.24,.68,.08)));
    float katsayi = p<=5. ? mix(.29,1.,p*.2) : 1.+.064*(p-5.);
    outgoingLight *= katsayi;
    outgoingLight += enerji * (diffuseColor.rgb * (.44+.62*enerji)
     + korantTon * (.036*maske+kenar*(.07+.47*maske)*enerji));
    float tepe = max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
    if(tepe>.68 && enerji>0.){
      float parlak = .68 + .32 * (1.-exp(-3.125*(tepe-.68)));
      outgoingLight *= mix(1.,parlak/tepe,enerji);
    }
    #include <opaque_fragment>
   `)
  }
  m.customProgramCacheKey=()=> 'korant-guc-v1'
  m.needsUpdate=true
 }
 function guc(p,renk=0xffffff){
  seviye.value=sinir(p)
  const rgb=ton.value
  for(let i=0;i<3;i++)rgb[i]=((renk>>(16-8*i))&255)/255
  return seviye.value
 }
 guc(baslangic)
 return guc
}
