Shader "Korant/Savas/SilahAhsabi"
{
    Properties
    {
        _BaseColor("Ceviz", Color)=(.51,.303,.16,1)
        _Tokmak("Yatay baş",Float)=0
        [HideInInspector]_Cull("Cull", Float)=2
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
            CBUFFER_START(UnityPerMaterial)
                half4 _BaseColor;
                half _Tokmak;
            CBUFFER_END
            struct V { float4 p:POSITION; float3 n:NORMAL; };
            struct F { float4 p:SV_POSITION; float3 local:TEXCOORD0; float3 world:TEXCOORD1; half3 ekIsik:TEXCOORD5;
                half3 n:TEXCOORD2; half fog:TEXCOORD3; };
            F Vert(V i)
            {
                F o;
                o.local=i.p.xyz;
                o.world=TransformObjectToWorld(i.p.xyz);
                o.p=TransformWorldToHClip(o.world);
                o.n=TransformObjectToWorldNormal(i.n);
                o.fog=ComputeFogFactor(o.p.z);
                o.ekIsik = VertexLighting(o.world,o.n);
                return o;
            }
            half4 Frag(F i):SV_Target
            {
                // Sapın halkaları dikey, tokmağın başı yatay. Yerel örnekleme
                // kılcal damarları silah dönerken yüzeyde sabit tutar.
                float3 a=i.local;
                float yatay=_Tokmak*step(.493,a.y);
                float3 q=lerp(a,float3(a.y-.615,a.x,a.z),yatay);
                float2 r=q.xz+float2(.014,.009)+.0026*sin(q.y*float2(16.,11.)+q.zx*25.);
                float halka=length(r)*538.+.52*sin(q.y*27.+q.x*62.)+.43*sin(91.*q.z+q.x*95.);
                float iz=sin(halka)*.5+.5;
                float filtre=saturate(1.-.29*fwidth(halka));
                float tel=(q.x+.63*q.z)*1323.+q.y*25.+2.*sin(halka*.37);
                half damar=1.+(.16-.61*iz*iz*iz*iz)*filtre;
                damar+=.14*sin(tel)*saturate(1.-.21*fwidth(tel));
                half3 renk=_BaseColor.rgb*damar*lerp(.88,1.25,yatay);
                half3 n=normalize(i.n);
                Light key=GetMainLight(TransformWorldToShadowCoord(i.world));
                half3 v=GetWorldSpaceNormalizeViewDir(i.world);
                half spec=pow(saturate(dot(n,SafeNormalize(v+key.direction))),15);
                half3 lit=renk*(half3(.43,.41,.44)+.56*SampleSH(n));
                lit+=key.color*key.shadowAttenuation*saturate(dot(n,key.direction))*(renk+.11*spec);
                lit += .38h * renk * KorantEkIsik(i.world,n,i.ekIsik);
                return half4(MixFog(lit,i.fog),1);
            }
            ENDHLSL
        }
        UsePass "Universal Render Pipeline/Lit/ShadowCaster"
        UsePass "Universal Render Pipeline/Lit/DepthOnly"
    }
}
