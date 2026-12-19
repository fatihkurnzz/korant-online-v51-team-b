Shader "Korant/Savas/OcakTeni"
{
    Properties
    {
        _BaseMap("Ten",2D)="white"{}
        _BaseColor("Ten tonu", Color)=(1,1,1,1)
        _Iris("Göz",Color)=(0.95,0.57,0.12,1)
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
            CBUFFER_START(UnityPerMaterial)
                half4 _Iris;
                float4 _BaseMap_ST;
                half4 _BaseColor;
            CBUFFER_END
            struct V { float4 pos:POSITION; half3 n:NORMAL; float2 uv:TEXCOORD0; half4 col:COLOR; };
            struct F {
                float4 pos:SV_POSITION;
                float2 uv:TEXCOORD0;
                half3 n:TEXCOORD1;
                float3 world:TEXCOORD2; half3 ekIsik:TEXCOORD5;
                half2 fogMask:TEXCOORD3;
                float3 yuz:TEXCOORD4;
            };
            F Vert(V v)
            {
                F o;
                o.world=TransformObjectToWorld(v.pos.xyz);
                o.pos=TransformWorldToHClip(o.world);
                o.uv=TRANSFORM_TEX(v.uv,_BaseMap);
                o.n=TransformObjectToWorldNormal(v.n);
                o.fogMask=half2(ComputeFogFactor(o.pos.z),saturate((1.-v.col.b)/.52));
                o.yuz=float3((v.col.r-.5)*.25,.95+.25*v.col.g,v.col.a);
                o.ekIsik = VertexLighting(o.world,o.n);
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
                float x=abs(i.yuz.x);
                float y=i.yuz.y;
                half on=i.yuz.z*(1.-smoothstep(.072,.11,x));
                // Alt dudak, ağız kenarı ve burun deliği. Diş ağı ayrı.
                float agiz=abs(y-(1.032-.006*saturate(x/.043)));
                half iz=(1.-smoothstep(.0008,.0038,agiz))*(1.-smoothstep(.025,.047,x));
                float2 burun=(float2(x,y)-float2(.012,1.044))/float2(.006,.0034);
                half delik=1.-smoothstep(.25,1.25,dot(burun,burun));
                albedo*=1.-on*.82*max(iz,delik);
                // Kaşın altında daralan kapak ve göz bebeği.
                float2 q=float2(x-.039,y-1.101);
                q.y-=.19*q.x;
                float2 elips=q/float2(.021,.0075);
                half yuva=on*(1.-smoothstep(1.,4.5,dot(elips,elips)));
                half goz=on*(1.-smoothstep(.45,1.,dot(elips,elips)));
                float hat=abs(q.y-.013-.08*q.x+14.*q.x*q.x);
                half kas=on*(1.-smoothstep(.002,.007,hat))*(1.-smoothstep(.017,.036,abs(q.x)));
                albedo*=1.-.82*max(kas,yuva);
                // Alın ve burun kökündeki çizgiler yalnız ön yüzde kalır.
                float oyuk=abs(x-.012-.44*(y-1.117));
                float kat=abs(y-1.142-.005*sin(x*68.));
                half kirisik=(1.-smoothstep(.001,.004,oyuk))*smoothstep(1.103,1.12,y)*(1.-smoothstep(1.138,1.154,y));
                kirisik=max(kirisik,(1.-smoothstep(.0006,.004,kat))*(1.-smoothstep(.033,.077,x)));
                half yanak=(1.-smoothstep(.001,.006,abs(x-.020+.65*(y-1.061))))*(1.-smoothstep(.018,.031,abs(y-1.046)));
                albedo*=1.-on*(.19*kirisik+.25*yanak);
                Light gunes=GetMainLight(TransformWorldToShadowCoord(i.world));
                half3 h=SafeNormalize(gunes.direction+v);
                half d=saturate(dot(n,gunes.direction));
                half rim=1.-saturate(dot(n,v));
                half3 lit=albedo*(half3(.36,.40,.47)+.36*SampleSH(n));
                lit+=gunes.color*gunes.shadowAttenuation*d*(albedo+.045*pow(saturate(dot(n,h)),23.));
                lit+=rim*rim*rim*half3(.048,.074,.12);
                float r=length(q);
                half3 iris=lerp(_Iris.rgb*.58,half3(.225,.177,.097),smoothstep(.006,.008,r));
                iris*=.06+.94*smoothstep(.0027,.0045,r);
                iris+=.8*(1.-smoothstep(.0004,.0018,length(q-float2(-.002,.002))));
                lit=lerp(lit,iris,goz);
                lit += .38h * albedo * KorantEkIsik(i.world,n,i.ekIsik);
                return half4(MixFog(lit,i.fogMask.x),1);
            }
            ENDHLSL
        }
        UsePass "Universal Render Pipeline/Lit/ShadowCaster"
        UsePass "Universal Render Pipeline/Lit/DepthOnly"
    }
}
