Shader "Korant/Savas/SancakCeligi"
{
    Properties
    {
        _BaseMap("Dokuma",2D)="white"{}
        _BumpMap("Kabartma",2D)="bump"{}
        _BaseColor("Zırh", Color)=(1,1,1,1)
        _Run("Göğüs rünü",Float)=0
        _Pay("Plaka",Float)=1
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
                half4 _BaseColor;
                half _Run,_Pay;
                half roughnessFactor,metallicFactor;
            CBUFFER_END
            struct V { float4 pos:POSITION; half3 n:NORMAL; half4 t:TANGENT; float2 uv:TEXCOORD0; float2 isaret:TEXCOORD1; };
            struct F {
                float4 pos:SV_POSITION;
                float2 uv:TEXCOORD0;
                half3 n:TEXCOORD1;
                half4 t:TEXCOORD2;
                float3 world:TEXCOORD3; half3 ekIsik:TEXCOORD6;
                half fog:TEXCOORD4;
                float2 isaret:TEXCOORD5;
            };
            F Vert(V v)
            {
                F o;
                o.world=TransformObjectToWorld(v.pos.xyz);
                o.pos=TransformWorldToHClip(o.world);
                o.uv=TRANSFORM_TEX(v.uv,_BaseMap);
                o.n=TransformObjectToWorldNormal(v.n);
                o.t=half4(TransformObjectToWorldDir(v.t.xyz),v.t.w*GetOddNegativeScale());
                o.fog=ComputeFogFactor(o.pos.z);
                o.isaret=v.isaret-.5;
                o.ekIsik = VertexLighting(o.world,o.n);
                return o;
            }
            half4 Frag(F i):SV_Target
            {
                half3 p=SAMPLE_TEXTURE2D(_BaseMap,sampler_BaseMap,i.uv).rgb;
                half3 b=UnpackNormalScale(SAMPLE_TEXTURE2D(_BumpMap,sampler_BumpMap,i.uv),.82);
                half3 n=normalize(i.t.xyz*b.x + cross(i.n,i.t.xyz)*i.t.w*b.y + i.n*b.z);
                // Atlasın çizik, perçin ve dikişleri metalin içinde de okunur.
                half l=dot(p,half3(.26,.61,.13));
                half golge=smoothstep(.004,.068,l);
                half3 celik=half3(.63,.73,.86)*(.051+1.39*sqrt(l));
                half3 deri=half3(.16,.116,.089)*(.18+2.52*sqrt(l));
                half bant=smoothstep(.165,.39,(p.r-p.b)/max(.025,p.r+p.b));
                half pay=_Pay*(1.-.56*bant)*(.55+.45*golge);
                half3 albedo=lerp(deri,celik,pay)*_BaseColor.rgb;
                Light key=GetMainLight(TransformWorldToShadowCoord(i.world));
                half3 v=GetWorldSpaceNormalizeViewDir(i.world);
                half3 h=SafeNormalize(key.direction+v);
                half ndl=saturate(dot(n,key.direction));
                half rim=1.-saturate(dot(v,n));
                half3 reflets=reflect(-v,n);
                half eclat=pow(saturate(dot(n,h)),lerp(94.,19.,roughnessFactor));
                half3 lit=albedo*(half3(.27,.31,.36)+.44*SampleSH(n));
                lit+=key.color*key.shadowAttenuation*ndl*
                     (albedo+eclat*(.086+pay*(.49+metallicFactor)));
                lit+=pay*half3(.18,.21,.29)*smoothstep(.17,.77,reflets.y);
                lit+=rim*rim*rim*half3(.08,.116,.17);
                // En dışta koyu oyuk, sonra gümüş çerçeve ve dört mavi faset.
                float2 q=i.isaret/float2(.035,.044);
                float r=abs(q.x)+abs(q.y);
                float aa=clamp(fwidth(r)*.63,.024,.24);
                half yuva=_Run*(1.-smoothstep(1.29-aa,1.29+aa,r));
                half cerceve=1.-smoothstep(1.12-aa,1.12+aa,r);
                half kristal=1.-smoothstep(.77-aa,.77+aa,r);
                half3 faset=lerp(half3(.016,.159,.4),half3(.211,.87,1.39),
                    saturate(.71+q.x-.73*q.y-.43*r));
                half3 tas=lerp(half3(.028,.036,.049),lit+.22,cerceve);
                lit=lerp(lit,lerp(tas,faset,kristal),yuva);
                lit += .38h * albedo * KorantEkIsik(i.world,n,i.ekIsik);
                return half4(MixFog(lit,i.fog),1);
            }
            ENDHLSL
        }
        UsePass "Universal Render Pipeline/Lit/ShadowCaster"
        UsePass "Universal Render Pipeline/Lit/DepthOnly"
    }
}
