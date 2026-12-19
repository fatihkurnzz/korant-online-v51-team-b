Shader "Korant/Savaş/Zemin teması"
{
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "Queue"="Transparent-20" "RenderType"="Transparent" }
        Pass
        {
            Tags { "LightMode"="SRPDefaultUnlit" }
            ZWrite Off
            Cull Off
            Blend DstColor Zero
            HLSLPROGRAM
            #pragma target 2.0
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            struct App { float3 p:POSITION; float3 iz:TEXCOORD0; };
            struct V { float4 p:SV_POSITION; half3 iz:TEXCOORD0; };
            V Vert(App v)
            {
                V o;
                o.p = TransformObjectToHClip(v.p);
                o.iz = v.iz;
                return o;
            }
            half4 Frag(V i):SV_Target
            {
                half a = saturate(1.0h-dot(i.iz.xy,i.iz.xy));
                return half4(1.0h-a*a*i.iz.z*half3(1.0h,.96h,.88h),1);
            }
            ENDHLSL
        }
    }
}
