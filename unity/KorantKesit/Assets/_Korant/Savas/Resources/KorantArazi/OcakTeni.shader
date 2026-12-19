Shader "Korant/Savas/OcakTeni"
{
    Properties
    {
        _BaseMap("Ten",2D)="white"{}
        _BaseColor("Ten tonu", Color)=(1,1,1,1)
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
            #pragma fragment Frag
            #pragma target 3.0
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile_fragment _ _SHADOWS_SOFT
            #pragma multi_compile_fog
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            TEXTURE2D(_BaseMap); SAMPLER(sampler_BaseMap);
            CBUFFER_START(UnityPerMaterial)
                float4 _BaseMap_ST;
                half4 _BaseColor;
            CBUFFER_END
            struct V { float4 pos:POSITION; half3 n:NORMAL; float2 uv:TEXCOORD0; half4 col:COLOR; };
            struct F {
                float4 pos:SV_POSITION;
                float2 uv:TEXCOORD0;
                half3 n:TEXCOORD1;
                float3 world:TEXCOORD2;
                half2 fogMask:TEXCOORD3;
            };
            F Vert(V v)
            {
                F o;
                o.world=TransformObjectToWorld(v.pos.xyz);
                o.pos=TransformWorldToHClip(o.world);
                o.uv=TRANSFORM_TEX(v.uv,_BaseMap);
                o.n=TransformObjectToWorldNormal(v.n);
                o.fogMask=half2(ComputeFogFactor(o.pos.z),saturate((1.-v.col.b)/.52));
                return o;
            }
            half4 Frag(F i):SV_Target
            {
                half3 c=SAMPLE_TEXTURE2D(_BaseMap,sampler_BaseMap,i.uv).rgb;
                half3 n=normalize(i.n);
                half3 v=GetWorldSpaceNormalizeViewDir(i.world);
                half3 ton=half3(.255,.296,.067);
                half gri=dot(c,half3(.50,.40,.10));
                half3 ten=ton*(.23+1.75*gri);
                half3 albedo=lerp(ten,ton,smoothstep(.01,.77,i.fogMask.y))*_BaseColor.rgb;
                Light gunes=GetMainLight(TransformWorldToShadowCoord(i.world));
                half3 h=SafeNormalize(gunes.direction+v);
                half d=saturate(dot(n,gunes.direction));
                half rim=1.-saturate(dot(n,v));
                half3 lit=albedo*(half3(.36,.40,.47)+.36*SampleSH(n));
                lit+=gunes.color*gunes.shadowAttenuation*d*(albedo+.045*pow(saturate(dot(n,h)),23.));
                lit+=rim*rim*rim*half3(.048,.074,.12);
                return half4(MixFog(lit,i.fogMask.x),1);
            }
            ENDHLSL
        }
        UsePass "Universal Render Pipeline/Lit/ShadowCaster"
        UsePass "Universal Render Pipeline/Lit/DepthOnly"
    }
}
