Shader "Korant/Savas/SancakKumasi"
{
    Properties
    {
        _BaseMap("Dokuma",2D)="white"{}
        _BumpMap("Kabartma",2D)="bump"{}
        _BaseColor("Zırh", Color)=(1,1,1,1)
        _Nisan("Sınıf işlemesi",Float)=0
        _Kor("Kragmir",Float)=0
        _Dokuma("Kumaş payı",Range(0,1))=1
        _Atlas("Kızıl alanlı atlas",Float)=1
        _Kumas("Kumaş",Color)=(0.15,0.4,0.86,1)
        _Metal("Levha",Color)=(0.8,0.74,0.54,1)
        roughnessFactor("Pürüz",Range(0,1))=.62
        metallicFactor("Metal",Range(0,1))=.24
        [HideInInspector]_Cull("Cull",Float)=2
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" "RenderPipeline"="UniversalPipeline" "Queue"="Geometry" }
        Pass
        {
            Tags { "LightMode"="UniversalForwardOnly" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma multi_compile _ _ADDITIONAL_LIGHTS_VERTEX _ADDITIONAL_LIGHTS
            #pragma fragment Frag
            #pragma target 3.0
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile_fragment _ _SHADOWS_SOFT
            #pragma multi_compile_fog
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "KorantEkIsik.hlsl"
            TEXTURE2D(_BaseMap); SAMPLER(sampler_BaseMap);
            TEXTURE2D(_BumpMap); SAMPLER(sampler_BumpMap);
            CBUFFER_START(UnityPerMaterial)
                float4 _BaseMap_ST;
                half4 _BaseColor,_Kumas,_Metal;
                half roughnessFactor,metallicFactor,_Dokuma,_Atlas,_Nisan,_Kor;
            CBUFFER_END
            struct V { float4 pos:POSITION; half3 n:NORMAL; half4 t:TANGENT; float2 uv:TEXCOORD0; float2 isaret:TEXCOORD1; };
            struct F {
                float4 pos:SV_POSITION;
                float2 uv:TEXCOORD0;
                half3 n:TEXCOORD1;
                half4 t:TEXCOORD2;
                float3 world:TEXCOORD3; half3 ekIsik:TEXCOORD5;
                half fog:TEXCOORD4; float2 isaret:TEXCOORD6;
            };
            F Vert(V v)
            {
                F o;
                o.world=TransformObjectToWorld(v.pos.xyz);
                o.pos=TransformWorldToHClip(o.world);
                o.isaret=v.isaret-.5;
                o.uv=TRANSFORM_TEX(v.uv,_BaseMap);
                o.n=TransformObjectToWorldNormal(v.n);
                o.t=half4(TransformObjectToWorldDir(v.t.xyz),v.t.w*GetOddNegativeScale());
                o.fog=ComputeFogFactor(o.pos.z);
                o.ekIsik = VertexLighting(o.world,o.n);
                return o;
            }
            half4 Frag(F i):SV_Target
            {
                half3 p=SAMPLE_TEXTURE2D(_BaseMap,sampler_BaseMap,i.uv).rgb;
                half3 b=UnpackNormalScale(SAMPLE_TEXTURE2D(_BumpMap,sampler_BumpMap,i.uv),.82);
                half3 n=normalize(i.t.xyz*b.x + cross(i.n,i.t.xyz)*i.t.w*b.y + i.n*b.z);
                // Kırmızı boyalı iplikleri parlaklıklarını koruyarak ayır.
                // Sarı bordür, perçin ve zincir dokusu metalde kalır.
                half sum=max(.012h,p.r+p.g+p.b);
                half cloth=smoothstep(.10h,.27h,(p.r-max(p.g,p.b))/sum);
                half gold=smoothstep(.07h,.23h,(p.g-p.b)/sum);
                half3 plate=lerp(p*_Metal.rgb,p*half3(1.03,.93,.72),gold);
                // Elentha erkek atlası kırmızı kumaşı ayırır. Koyu deri
                // atlaslarında orijinal oyma ve dikiş kontrastını koru.
                half gri=dot(p,half3(.27,.64,.09));
                half metalik=lerp(smoothstep(.19,.56,gri),gold,_Atlas);
                half dokuma=lerp(.94*(1.-.86*metalik),cloth,_Atlas)*_Dokuma;
                half3 dokurengi=_Kumas.rgb*(.15+1.43*sqrt(lerp(gri,p.r,_Atlas)));
                half3 percin=_Metal.rgb*(.063+1.05*sqrt(gri));
                half3 yuzey=lerp(lerp(p*.67,percin,metalik),plate,_Atlas);
                half3 albedo=lerp(yuzey,dokurengi,dokuma)*_BaseColor.rgb;
                cloth=dokuma;
                Light key=GetMainLight(TransformWorldToShadowCoord(i.world));
                half3 v=GetWorldSpaceNormalizeViewDir(i.world);
                half3 h=SafeNormalize(key.direction+v);
                half ndl=saturate(dot(n,key.direction));
                half rim=1.-saturate(dot(v,n));
                half rough=lerp(roughnessFactor,.84,cloth);
                half shine=pow(saturate(dot(n,h)),lerp(86.,12.,rough));
                half3 lit=albedo*(half3(.36,.41,.52)+.42*SampleSH(n));
                lit+=key.color*key.shadowAttenuation*ndl*
                     (albedo+shine*lerp(.16+metallicFactor,.035,cloth));
                lit+=rim*rim*rim*half3(.064,.098,.17);
                // İkinci UV göğüs parçasının bağ pozunda, karakterle birlikte esner.
                // Kurdele, toka ve işlemeyi aynı geçişte çiz. Genişlikleri piksele göre süz.
                if(_Nisan>.5h)
                {
                    float2 xy=i.isaret;
                    float x=abs(xy.x);
                    float y=xy.y;
                    float aa=clamp(max(fwidth(x),fwidth(y)),.001,.018);
                    half on=(1.-smoothstep(.137,.17,x))*(1.-smoothstep(.215,.27,abs(y)));
                    float kol=abs(y+.69*x-.046);
                    float cizgi=abs(y+.61*x-.134);
                    float sirt=abs(x-.115+.07*y);
                    if(_Nisan<1.5h)
                    {
                        kol=abs(abs(y-.062)-x*.99);
                        cizgi=abs(y+.47*x-.195);
                        sirt=abs(x-.126);
                    }
                    half pay=1.-smoothstep(.023-aa,.023+aa,kol);
                    float fitil=min(abs(kol-.021),min(abs(cizgi-.012),abs(sirt-.008)));
                    half isleme=1.-smoothstep(.003-aa*.55,.003+aa*.55,fitil);
                    half3 metal=half3(.74,.44,.155)*(.72+.28*ndl);
                    half3 deri=half3(.063,.025,.016)*(.54+gri*2.4);
                    float dy=y-(_Nisan<1.5h?.062:.037);
                    float elmas=x+.74*abs(dy);
                    half taka=1.-smoothstep(.041-aa,.041+aa,elmas);
                    half tas=1.-smoothstep(.024-aa,.024+aa,elmas);
                    half3 oz=_Nisan>2.5h?half3(.28,.62,1.05):(_Nisan>1.5h?half3(.56,.18,.83):half3(.056,.29,.46));
                    oz=lerp(oz,half3(1.1,.165,.034),_Kor);
                    half3 zemin=lerp(lit,deri,pay*.96);
                    zemin=lerp(zemin,metal,isleme);
                    half3 toka=lerp(metal,oz*(.44+saturate(.53+xy.x*24.-dy*17.)),tas);
                    lit=lerp(lit,lerp(zemin,toka,taka),on);
                }
                lit += .38h * albedo * KorantEkIsik(i.world,n,i.ekIsik);
                return half4(MixFog(lit,i.fog),1);
            }
            ENDHLSL
        }
        UsePass "Universal Render Pipeline/Lit/ShadowCaster"
        UsePass "Universal Render Pipeline/Lit/DepthOnly"
    }
}
