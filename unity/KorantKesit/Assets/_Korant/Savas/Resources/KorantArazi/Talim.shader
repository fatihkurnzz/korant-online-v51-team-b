Shader "Korant/Savaş/Ocak talim giysisi"
{
    Properties
    {
        _BaseMap("Giysi",2D)="white"{}
        _BaseColor("Deri",Color)=(.44,.26,.17,1)
        _Desen("Doku payı",Float)=1
        [HideInInspector]_Cull("Cull",Float)=2
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "Queue"="Geometry" "RenderType"="Opaque" }
        Pass
        {
            Tags { "LightMode"="UniversalForwardOnly" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma multi_compile _ _ADDITIONAL_LIGHTS_VERTEX _ADDITIONAL_LIGHTS
            #pragma fragment Frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile_fragment _ _SHADOWS_SOFT
            #pragma multi_compile_fog
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "KorantEkIsik.hlsl"
            TEXTURE2D(_BaseMap); SAMPLER(sampler_BaseMap);
            CBUFFER_START(UnityPerMaterial)
                float4 _BaseMap_ST;
                half4 _BaseColor;
                half _Desen;
            CBUFFER_END
            struct App { float4 p:POSITION; half3 n:NORMAL; float2 uv:TEXCOORD0; half3 c:COLOR; };
            struct V { float4 p:SV_POSITION; float3 world:TEXCOORD0; half3 ekIsik:TEXCOORD5; half3 n:TEXCOORD1;
                       float2 uv:TEXCOORD2; half3 c:COLOR; half fog:TEXCOORD3; };
            V Vert(App v)
            {
                V o;
                o.world = TransformObjectToWorld(v.p.xyz);
                o.p = TransformWorldToHClip(o.world);
                o.n = TransformObjectToWorldNormal(v.n);
                o.uv = TRANSFORM_TEX(v.uv,_BaseMap);
                o.c = v.c;
                o.fog = ComputeFogFactor(o.p.z);
                o.ekIsik = VertexLighting(o.world,o.n);
                return o;
            }
            half4 Frag(V i):SV_Target
            {
                half3 p = SAMPLE_TEXTURE2D(_BaseMap,sampler_BaseMap,i.uv).rgb;
                half3 n = normalize(i.n);
                half3 v = GetWorldSpaceNormalizeViewDir(i.world);
                Light key = GetMainLight(TransformWorldToShadowCoord(i.world));
                // Arma ve ateşli çeliğin yerinde mat, koyu tabaklanmış deri.
                half3 boya = lerp(i.c,p,_Desen);
                half deri = saturate(dot(boya,half3(.24,.62,.14)));
                half3 tint = _BaseColor.rgb * (.29h+1.87h*sqrt(deri));
                half kenar = 1-saturate(dot(n,v));
                half kabarti = saturate(dot(n,key.direction));
                half3 isik = half3(.28,.31,.36)+.34h*SampleSH(n)
                           + key.color*key.shadowAttenuation*kabarti;
                half3 kumas = tint*isik + half3(.05,.033,.024)*kenar*kenar;
                kumas += .38h * tint * KorantEkIsik(i.world,n,i.ekIsik);
                return half4(MixFog(kumas,i.fog),1);
            }
            ENDHLSL
        }
        UsePass "Universal Render Pipeline/Lit/ShadowCaster"
        UsePass "Universal Render Pipeline/Lit/DepthOnly"
    }
}
