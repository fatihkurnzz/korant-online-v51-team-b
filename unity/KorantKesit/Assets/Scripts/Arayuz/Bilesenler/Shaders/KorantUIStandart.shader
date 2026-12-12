// Korant/UI-Standart — tüm Korant UI grafiklerinin tek ortak shader'ı.
// Yapı Unity'nin yerleşik "UI/Default" shader'ının (Unity 6000.0, URP'de de kullanılan) birebir kopyasıdır:
// stencil (Mask), _ClipRect (RectMask2D, UNITY_UI_CLIP_RECT), UNITY_UI_ALPHACLIP, _TextureSampleAdd (Alpha8 / font),
// ColorMask, ZTest [unity_GUIZTestMode]. Eklenenler (CSS filter karşılığı, W3C Filter Effects matrisi):
//   _GriTon     grayscale(a)   : c' = mix(c, luma(c), a), luma = .2126 R + .7152 G + .0722 B
//   _Parlaklik  brightness(b)  : c' = c * b
//   _RenkCarpani               : ek çarpan (kilitli/özel tonlar için; varsayılan beyaz)
// CSS filtreleri sRGB değerlerinde çalışır: proje Linear renk uzayındaysa renk önce gamaya çevrilir, filtre uygulanır,
// sonra doğrusala döner (UNITY_COLORSPACE_GAMMA tanımlı değilse). Filtre etkisizken (0, 1) dal maliyeti yok sayılabilir.
// Durum başına PAYLAŞILAN malzeme önayarları TemaUretici'de üretilir (Normal, Basılı 0/1.2, Devre dışı .8/.7, Kilitli .7/.8);
// öğe başına malzeme oluşturulmaz. Mask bileşeni stencil kopyasını uGUI'nin kendi önbelleğinden (StencilMaterial) alır.
// DOĞRULANMADI: bu ortamda Unity yok; shader derlenmedi. İlk açılışta Console'da hata olup olmadığına bakın.
Shader "Korant/UI-Standart"
{
    Properties
    {
        [PerRendererData] _MainTex ("Sprite Texture", 2D) = "white" {}
        _Color ("Tint", Color) = (1,1,1,1)

        _GriTon ("Gri Ton (grayscale)", Range(0, 1)) = 0
        _Parlaklik ("Parlaklık (brightness)", Range(0, 3)) = 1
        _RenkCarpani ("Renk Çarpanı", Color) = (1,1,1,1)

        _StencilComp ("Stencil Comparison", Float) = 8
        _Stencil ("Stencil ID", Float) = 0
        _StencilOp ("Stencil Operation", Float) = 0
        _StencilWriteMask ("Stencil Write Mask", Float) = 255
        _StencilReadMask ("Stencil Read Mask", Float) = 255

        _ColorMask ("Color Mask", Float) = 15

        [Toggle(UNITY_UI_ALPHACLIP)] _UseUIAlphaClip ("Use Alpha Clip", Float) = 0
    }

    SubShader
    {
        Tags
        {
            "Queue"="Transparent"
            "IgnoreProjector"="True"
            "RenderType"="Transparent"
            "PreviewType"="Plane"
            "CanUseSpriteAtlas"="True"
        }

        Stencil
        {
            Ref [_Stencil]
            Comp [_StencilComp]
            Pass [_StencilOp]
            ReadMask [_StencilReadMask]
            WriteMask [_StencilWriteMask]
        }

        Cull Off
        Lighting Off
        ZWrite Off
        ZTest [unity_GUIZTestMode]
        Blend One OneMinusSrcAlpha
        ColorMask [_ColorMask]

        Pass
        {
            Name "Default"
        CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma target 2.0

            #include "UnityCG.cginc"
            #include "UnityUI.cginc"

            #pragma multi_compile_local _ UNITY_UI_CLIP_RECT
            #pragma multi_compile_local _ UNITY_UI_ALPHACLIP

            struct appdata_t
            {
                float4 vertex   : POSITION;
                float4 color    : COLOR;
                float2 texcoord : TEXCOORD0;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };

            struct v2f
            {
                float4 vertex   : SV_POSITION;
                fixed4 color    : COLOR;
                float2 texcoord  : TEXCOORD0;
                float4 worldPosition : TEXCOORD1;
                float4  mask : TEXCOORD2;
                UNITY_VERTEX_OUTPUT_STEREO
            };

            sampler2D _MainTex;
            fixed4 _Color;
            fixed4 _TextureSampleAdd;
            float4 _ClipRect;
            float4 _MainTex_ST;
            float _UIMaskSoftnessX;
            float _UIMaskSoftnessY;
            int _UIVertexColorAlwaysGammaSpace;

            half _GriTon;
            half _Parlaklik;
            fixed4 _RenkCarpani;

            v2f vert(appdata_t v)
            {
                v2f OUT;
                UNITY_SETUP_INSTANCE_ID(v);
                UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(OUT);
                float4 vPosition = UnityObjectToClipPos(v.vertex);
                OUT.worldPosition = v.vertex;
                OUT.vertex = vPosition;

                float2 pixelSize = vPosition.w;
                pixelSize /= float2(1, 1) * abs(mul((float2x2)UNITY_MATRIX_P, _ScreenParams.xy));

                float4 clampedRect = clamp(_ClipRect, -2e10, 2e10);
                float2 maskUV = (v.vertex.xy - clampedRect.xy) / (clampedRect.zw - clampedRect.xy);
                OUT.texcoord = TRANSFORM_TEX(v.texcoord.xy, _MainTex);
                OUT.mask = float4(v.vertex.xy * 2 - clampedRect.xy - clampedRect.zw, 0.25 / (0.25 * half2(_UIMaskSoftnessX, _UIMaskSoftnessY) + abs(pixelSize.xy)));

                if (_UIVertexColorAlwaysGammaSpace)
                {
                    if(!IsGammaSpace())
                    {
                        v.color.rgb = UIGammaToLinear(v.color.rgb);
                    }
                }

                OUT.color = v.color * _Color * _RenkCarpani;
                return OUT;
            }

            // CSS filter: sRGB değerlerinde grayscale + brightness (W3C Filter Effects 1, §13.1 grayscale/brightness matrisleri)
            half3 CssFiltre(half3 c)
            {
                #if !defined(UNITY_COLORSPACE_GAMMA)
                c = LinearToGammaSpace(c);
                #endif
                half l = dot(c, half3(0.2126, 0.7152, 0.0722));
                c = lerp(c, l.xxx, _GriTon);
                c = saturate(c * _Parlaklik);
                #if !defined(UNITY_COLORSPACE_GAMMA)
                c = GammaToLinearSpace(c);
                #endif
                return c;
            }

            fixed4 frag(v2f IN) : SV_Target
            {
                // Rounding (UI/Default ile aynı): kesin piksel hizası için
                const half alphaPrecision = half(0xff);
                const half invAlphaPrecision = half(1.0/alphaPrecision);
                IN.color.a = round(IN.color.a * alphaPrecision)*invAlphaPrecision;

                half4 color = IN.color * (tex2D(_MainTex, IN.texcoord) + _TextureSampleAdd);

                #ifdef UNITY_UI_CLIP_RECT
                half2 m = saturate((_ClipRect.zw - _ClipRect.xy - abs(IN.mask.xy)) * IN.mask.zw);
                color.a *= m.x * m.y;
                #endif

                #ifdef UNITY_UI_ALPHACLIP
                clip (color.a - 0.001);
                #endif

                // filtre önceden çarpılmamış renge uygulanır (CSS: filtre görüntünün renklerine)
                if (_GriTon > 0.0001 || abs(_Parlaklik - 1.0) > 0.0001)
                {
                    color.rgb = CssFiltre(color.rgb);
                }

                color.rgb *= color.a;

                return color;
            }
        ENDCG
        }
    }
}
