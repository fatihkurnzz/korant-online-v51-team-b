Shader "Korant/Savas/IslemeliKumas"
{
    Properties
    {
        _BaseColor("Dış kumaş", Color)=(.1,.25,.6,1)
        _Astar("Astar",Color)=(.05,.12,.23,1)
        _Sifa("Şifacı",Float)=0
        _Isleme("İşleme yoğunluğu",Range(0,1))=1
        [HideInInspector]_Cull("Cull",Float)=0
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" "RenderPipeline"="UniversalPipeline" "Queue"="Geometry" }
        Pass
        {
            Tags { "LightMode"="UniversalForwardOnly" }
            Cull Off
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
            CBUFFER_START(UnityPerMaterial)
                half4 _BaseColor,_Astar;
                half _Sifa, _Isleme;
            CBUFFER_END
            struct V { float4 pos:POSITION; float3 normal:NORMAL; float2 uv:TEXCOORD0; };
            struct F { float4 pos:SV_POSITION; half3 normal:TEXCOORD0; float2 uv:TEXCOORD1;
                float3 world:TEXCOORD2; half3 ekIsik:TEXCOORD5; half fog:TEXCOORD3; };
            F Vert(V i)
            {
                F o;
                o.world=TransformObjectToWorld(i.pos.xyz);
                o.pos=TransformWorldToHClip(o.world);
                o.normal=TransformObjectToWorldNormal(i.normal);
                o.uv=i.uv;
                o.fog=ComputeFogFactor(o.pos.z);
                o.ekIsik = VertexLighting(o.world,o.normal);
                return o;
            }
            half4 Frag(F i, FRONT_FACE_TYPE face:FRONT_FACE_SEMANTIC):SV_Target
            {
                float2 p=i.uv;
                half side=IS_FRONT_VFACE(face,1.,-1.);
                half3 n=normalize(i.normal)*side;
                float aa=max(.001,max(fwidth(p.x),fwidth(p.y))*.56);
                float border=min(min(p.x,1-p.x),1-p.y);
                float strip=min(abs(border-.023)-.012,abs(border-.061)-.005);
                float2 a=abs(p-float2(.5,.668))*float2(.96,1.18);
                float2 b=abs(float2(a.x+a.y,a.y-a.x))*.7071;
                float ray=min(max(a.x,a.y)+4.8*min(a.x,a.y)-.186,
                              max(b.x,b.y)+3.9*min(b.x,b.y)-lerp(.136,.18,_Sifa));
                // Çift tel ve açık iç motif. Uzaktaki ince çizgileri piksel genişliğiyle söndür.
                float radius=length(a);
                ray=max(ray,-ray-.013);
                float arc=min(abs(radius-.105)-.006,abs(radius-.046)-.007);
                arc=min(arc,radius-.017);
                float stitch=abs(frac(p.x*10)-.5)*.08+abs(p.y-.114)-.026;
                float waist=abs(abs(p.y-.053)-.038)-.007;
                float fil=min(waist,min(min(strip,stitch),min(ray,arc)));
                half gold=_Isleme*(1-smoothstep(-aa,aa,fil));
                half lining=max(1-step(0.,side),1-smoothstep(.045-aa,.045+aa,border));
                lining=max(lining,1-smoothstep(.091-aa,.091+aa,p.y));
                half3 dye=lerp(_BaseColor.rgb,_Astar.rgb,lining);
                float fold=31.416*p.x+.5*p.y;
                float detail=1-smoothstep(.005,.026,aa);
                float thread=sin(322*p.y+3*cos(fold))*cos(176*p.x);
                dye*=(.80+.12*cos(fold)+.045*cos(2*fold+1.7)+.035*thread*detail)
                    *(.78+.22*smoothstep(.07,.48,p.y));
                float etch=1-smoothstep(.009-aa,.009+aa,fil);
                dye=lerp(dye,dye*.27,etch);
                half3 c=lerp(dye,half3(.91,.51,.16),gold);
                Light key=GetMainLight(TransformWorldToShadowCoord(i.world));
                half3 v=GetWorldSpaceNormalizeViewDir(i.world);
                half nl=saturate(dot(n,key.direction));
                half shine=pow(saturate(dot(n,SafeNormalize(key.direction+v))),28);
                half rim=1.-saturate(dot(v,n));
                half3 lit=c*(half3(.42,.43,.52)+.47*SampleSH(n));
                lit+=key.color*key.shadowAttenuation*nl*(c+shine*(.04+.51*gold));
                lit+=rim*rim*rim*half3(.062,.087,.16);
                lit += .38h * c * KorantEkIsik(i.world,n,i.ekIsik);
                return half4(MixFog(lit,i.fog),1);
            }
            ENDHLSL
        }
        UsePass "Universal Render Pipeline/Lit/ShadowCaster"
        UsePass "Universal Render Pipeline/Lit/DepthOnly"
    }
}
