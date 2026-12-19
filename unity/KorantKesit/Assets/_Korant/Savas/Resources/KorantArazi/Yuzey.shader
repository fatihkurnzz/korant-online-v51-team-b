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
            #pragma multi_compile _ _ADDITIONAL_LIGHTS_VERTEX _ADDITIONAL_LIGHTS
            #pragma fragment Frag
            #pragma target 3.0
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile_fragment _ _SHADOWS_SOFT
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "KorantEkIsik.hlsl"
            TEXTURE2D(_Doku); SAMPLER(sampler_Doku);
            CBUFFER_START(UnityPerMaterial)
                half4 _Toprak, _Ot, _Tas, _Pus;
            CBUFFER_END
            struct App { float3 p:POSITION; half3 n:NORMAL; half4 c:COLOR; };
            struct V { float4 clip:SV_POSITION; float3 world:TEXCOORD0; half3 ekIsik:TEXCOORD5; half3 n:TEXCOORD1; half4 c:COLOR; };
            V Vert(App v)
            {
                V o;
                o.world = TransformObjectToWorld(v.p);
                o.clip = TransformWorldToHClip(o.world);
                o.n = TransformObjectToWorldNormal(v.n);
                o.c = v.c;
                o.ekIsik = VertexLighting(o.world,o.n);
                return o;
            }
            half4 Frag(V i) : SV_Target
            {
                // Sisle aynı paletten, alacakaranlıkta aydınlanan ufuk.
                if (dot(i.world.xz,i.world.xz)>34.*34.)
                {
                    half h=smoothstep(4.,20.,i.world.y);
                    half3 ufuk=_Pus.rgb*1.15h + half3(.08h,.054h,.032h);
                    half3 gok=_Pus.rgb*half3(.39h,.52h,.73h);
                    half pus=SAMPLE_TEXTURE2D_LOD(_Doku,sampler_Doku,
                        float2(i.world.x+i.world.z*.57,i.world.y*3.)*.019,0).g;
                    return half4(lerp(ufuk,gok,h)+(.035h*pus),1);
                }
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
                    // Eskimiş taş döşeme. Kırık köşeleri, derzleri ve otları aynı yüzeyde
                    // gölgelendir. Birimlerin ayaklarını etkileyen ek geometri yok.
                    float2 p = float2(dot(uv,float2(.866,.5)),dot(uv,float2(-.5,.866)));
                    p += .27*(a.rg-.5) + .13*(b.gr-.5) + .035*(b.ba-.5);
                    float z = p.x*1.62;
                    float row = floor(z);
                    float x = p.y*(.91+.20*frac(row*.618)) + frac(row*.574)*2.;
                    float2 cell = float2(x,z);
                    float2 g = frac(cell)-.5;
                    float2 d = (.5-abs(g))*float2(1.,.62);
                    half seed = frac(dot(frac(floor(cell)*float2(.614,.491)),float2(7.41,3.7)));
                    half joint = min(min(d.x,d.y), .71*(d.x+d.y)-.065*seed);
                    half profile = smoothstep(.005,.053,joint);
                    half lip = (1.-smoothstep(.036,.092,joint))*profile;
                    half wear = saturate(.32*a.b+.27*f.g+.41*b.g + .09*(seed-.5));
                    half dirt = smoothstep(.55,.67,wear+.18*smoothstep(3.3,5.4,r));
                    half moss = smoothstep(.52,.64, .35*a.r+.31*b.r+.34*f.r + .17*smoothstep(3.2,5.8,r)+.073*(1-profile));
                    half grain = saturate(.39*b.g+.22*a.b+.17*b.a+.22*b.b);
                    half3 stone = _Tas.rgb * (.63+.60*grain+.25*seed);
                    stone *= lerp(half3(.78,.86,1.),half3(1.14,1.,.86),a.g);
                    half3 soil = lerp(_Toprak.rgb,_Ot.rgb,moss);
                    half cracks = 1.-smoothstep(.007,.026,abs(b.r*.71+a.g*.29-.48));
                    half fissure = cracks*smoothstep(.47,.64,b.g);
                    half height = (1.-dirt)*(1.-moss*.82);
                    pigment = lerp(soil,stone,height);
                    pigment *= .34+.98*grain+.33*a.r;
                    cavity = lerp(.84,.25+.75*profile+.22*lip-.31*fissure,height);
                    cavity *= 1.-.57*smoothstep(3.2,7.,r);
                    half2 edgeNormal = (d.x<d.y ? half2(-.50,.866)*sign(g.x) : half2(.866,.5)*sign(g.y));
                    half2 tilt = (half2(b.r,a.b)-.5)*.8+(b.gb-.5)*.62+edgeNormal*lip*height*.71;
                    n=normalize(half3(tilt.x,1.,tilt.y));
                }
                else if (i.c.a > .95h) return half4(pigment*2.5,1);
                else if (i.c.a > .70h)
                {
                    // Taşın donuk yüzeyinde ince damarlar. Alevden bağımsız,
                    // zeminde de kullanılan doku örnekleriyle tek geçiş.
                    half vein = 1.-smoothstep(.008h,.046h,abs(a.g*.6h+b.b*.4h-.56h));
                    half haze = smoothstep(7.,16.,r);
                    half3 ice = pigment*(.61h+.39h*b.g+.24h*vein);
                    return half4(lerp(ice,_Pus.rgb,haze*.73h),1);
                }
                else
                {
                    pigment *= .28 + .67*a.g + .36*b.a + .4*b.r;
                    n = normalize(n+(b.rgb-.5)*.68);
                    cavity = lerp(.51,1.,smoothstep(-.04,.57,i.world.y));
                }
                Light light = GetMainLight(TransformWorldToShadowCoord(i.world));
                half ndl = saturate(dot(n,light.direction));
                half shade = lerp(.31,1.,smoothstep(.36,.58,f.g*.56+a.r*.44));
                half3 lighting = half3(.32,.39,.48) + light.color*ndl*light.shadowAttenuation*shade;
                half3 result = pigment*lighting*cavity;
                result += .38h * pigment*cavity * KorantEkIsik(i.world,n,i.ekIsik);
                half fog = smoothstep(8.,26.,r);
                return half4(lerp(result,_Pus.rgb,fog*.91),1);
            }
            ENDHLSL
        }
        UsePass "Universal Render Pipeline/Lit/ShadowCaster"
    }
}
