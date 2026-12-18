Shader "Korant/Savaş/Taş geçit"
{
    Properties
    {
        [NoScaleOffset] _Doku ("Taş ve yosun", 2D) = "gray" {}
        _Toprak ("Zemin", Color) = (.34,.30,.23,1)
        _Ot ("Bitki", Color) = (.18,.25,.17,1)
        _Tas ("Taş", Color) = (.43,.43,.40,1)
        _Pus ("Uzaklık", Color) = (.16,.23,.25,1)
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry" }
        Pass
        {
            Tags { "LightMode"="UniversalForward" }
            Cull Off
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma target 3.0
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile_fragment _ _SHADOWS_SOFT
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            TEXTURE2D(_Doku); SAMPLER(sampler_Doku);
            CBUFFER_START(UnityPerMaterial)
                half4 _Toprak, _Ot, _Tas, _Pus;
            CBUFFER_END
            struct App { float3 p:POSITION; half3 n:NORMAL; half4 c:COLOR; };
            struct V { float4 clip:SV_POSITION; float3 world:TEXCOORD0; half3 n:TEXCOORD1; half4 c:COLOR; };
            V Vert(App v)
            {
                V o;
                o.world = TransformObjectToWorld(v.p);
                o.clip = TransformWorldToHClip(o.world);
                o.n = TransformObjectToWorldNormal(v.n);
                o.c = v.c;
                return o;
            }
            half4 Frag(V i) : SV_Target
            {
                float2 uv = i.world.xz + i.world.y * float2(.43,.75);
                half4 a = SAMPLE_TEXTURE2D(_Doku,sampler_Doku,uv*.094);
                half4 b = SAMPLE_TEXTURE2D(_Doku,sampler_Doku,uv.yx*.347);
                half4 f = SAMPLE_TEXTURE2D(_Doku,sampler_Doku,uv*.021);
                half3 n = normalize(i.n);
                half3 pigment = i.c.rgb;
                float r = length(i.world.xz);
                half cavity = 1;
                if (i.c.a < .1h)
                {
                    // Toprak ve eş merkezli eski döşeme taşları tek yüzeyde.
                    float2 q = i.world.xz + .075 * (a.gb-.5) + .014 * (b.gb-.5);
                    float radius = length(q);
                    float row = floor(radius*1.55);
                    float sectors = 6 + 4*row;
                    float2 grid = float2(radius*1.55, atan2(q.y,q.x)*.159154943*sectors + row*.381966);
                    float2 edge = abs(frac(grid+.5)-.5);
                    float joint = min(edge.x, edge.y);
                    half stone = smoothstep(.36,.53, .41*a.r + .29*b.r + .30*f.g + .16*smoothstep(2.,4.,radius));
                    stone *= (1.-smoothstep(5.,8.,radius))*smoothstep(.03,.4,radius);
                    half moss = smoothstep(.43,.62, .35*a.b+.3*b.r+.35*f.r + .28*smoothstep(3.,7.,r));
                    half chip = smoothstep(.018,.066,joint);
                    half lip = 1.-smoothstep(.042,.095,joint);
                    half3 dirt = lerp(_Toprak.rgb,_Ot.rgb,moss);
                    pigment = lerp(dirt, _Tas.rgb * (.65+.55*b.g), stone);
                    pigment *= (.64 + .55*a.r + .4*b.a);
                    cavity = lerp(1.,.27+.73*chip+.17*lip*chip,stone);
                    cavity *= 1.-.50*smoothstep(3.5,10.,r);
                    n=normalize(half3((b.r-.5)*.29,1.,(a.b-.5)*.32));
                }
                else if (i.c.a > .95h) return half4(pigment*2.5,1);
                else
                {
                    pigment *= .57 + .55*a.g + .43*b.a;
                    cavity = lerp(.38,1.,smoothstep(-.04,.72,i.world.y));
                }
                Light light = GetMainLight(TransformWorldToShadowCoord(i.world));
                half ndl = saturate(dot(n,light.direction));
                half shade = lerp(.47,1.,smoothstep(.26,.63,f.g*.56+a.r*.44));
                half3 lighting = half3(.32,.39,.48) + light.color*ndl*light.shadowAttenuation*shade;
                half3 result = pigment*lighting*cavity;
                half fog = smoothstep(8.,26.,r);
                return half4(lerp(result,_Pus.rgb,fog*.91),1);
            }
            ENDHLSL
        }
        UsePass "Universal Render Pipeline/Lit/ShadowCaster"
    }
}
