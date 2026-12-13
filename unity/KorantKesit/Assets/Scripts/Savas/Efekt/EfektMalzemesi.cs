using UnityEngine;
using UnityEngine.Rendering;

namespace Korant.Savas.Efekt
{
    /// <summary>
    /// URP "Universal Render Pipeline/Particles/Unlit" malzeme ayarı (BaseShaderGUI.SetupMaterialBlendMode'un karşılığı;
    /// Assets/Scripts/Sahne/Malzemeler.cs ile aynı yol). Editör üretiminde kullanılır; çalışma anında da güvenlidir.
    /// </summary>
    public static class EfektMalzemesi
    {
        public const string UrpParcacik = "Universal Render Pipeline/Particles/Unlit";

        public static readonly int BaseMap = Shader.PropertyToID("_BaseMap");
        public static readonly int BaseColor = Shader.PropertyToID("_BaseColor");
        static readonly int Surface = Shader.PropertyToID("_Surface");
        static readonly int Blend = Shader.PropertyToID("_Blend");
        static readonly int SrcBlend = Shader.PropertyToID("_SrcBlend");
        static readonly int DstBlend = Shader.PropertyToID("_DstBlend");
        static readonly int SrcBlendAlpha = Shader.PropertyToID("_SrcBlendAlpha");
        static readonly int DstBlendAlpha = Shader.PropertyToID("_DstBlendAlpha");
        static readonly int ZWrite = Shader.PropertyToID("_ZWrite");
        static readonly int ColorMode = Shader.PropertyToID("_ColorMode");
        static readonly int Cull = Shader.PropertyToID("_Cull");

        /// <summary>Yeni parçacık malzemesi; shader yoksa (URP kurulu değil) Sprites/Default.</summary>
        public static Material Olustur(bool toplamali, Texture doku, string ad)
        {
            var sh = Shader.Find(UrpParcacik) ?? Shader.Find("Sprites/Default");
            var m = new Material(sh) { name = ad };
            Ayarla(m, toplamali, doku);
            return m;
        }

        public static void Ayarla(Material m, bool toplamali, Texture doku)
        {
            if (m == null) return;
            if (m.HasProperty(Surface))
            {
                m.SetFloat(Surface, 1f);                      // saydam
                m.SetFloat(Blend, toplamali ? 2f : 0f);       // 2 Additive, 0 Alpha
                m.SetFloat(SrcBlend, (float)BlendMode.SrcAlpha);
                m.SetFloat(DstBlend, (float)(toplamali ? BlendMode.One : BlendMode.OneMinusSrcAlpha));
                if (m.HasProperty(SrcBlendAlpha)) m.SetFloat(SrcBlendAlpha, (float)BlendMode.One);
                if (m.HasProperty(DstBlendAlpha)) m.SetFloat(DstBlendAlpha, (float)(toplamali ? BlendMode.One : BlendMode.OneMinusSrcAlpha));
                m.SetFloat(ZWrite, 0f);
                if (m.HasProperty(ColorMode)) m.SetFloat(ColorMode, 0f);   // çarp (vertex rengi × _BaseColor)
                if (m.HasProperty(Cull)) m.SetFloat(Cull, (float)CullMode.Off);
                m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
                m.DisableKeyword("_ALPHAPREMULTIPLY_ON");
                m.DisableKeyword("_ALPHAMODULATE_ON");
                m.DisableKeyword("_ALPHATEST_ON");
                m.SetOverrideTag("RenderType", "Transparent");
                m.SetShaderPassEnabled("DepthOnly", false);
                m.SetShaderPassEnabled("ShadowCaster", false);
            }
            if (doku != null)
            {
                if (m.HasProperty(BaseMap)) m.SetTexture(BaseMap, doku);
                else m.mainTexture = doku;
            }
            if (m.HasProperty(BaseColor)) m.SetColor(BaseColor, Color.white);
            m.renderQueue = (int)RenderQueue.Transparent;
            m.enableInstancing = false;
        }

        /// <summary>Yumuşak yuvarlak nokta dokusu (merkez beyaz, kenar saydam). Editör bunu PNG olarak kaydeder.</summary>
        public static Texture2D YumusakNokta(int boyut = 64)
        {
            var t = new Texture2D(boyut, boyut, TextureFormat.RGBA32, false) { name = "efekt_yumusak_nokta", wrapMode = TextureWrapMode.Clamp };
            var p = new Color32[boyut * boyut];
            float r = (boyut - 1) * 0.5f;
            for (int y = 0; y < boyut; y++)
            for (int x = 0; x < boyut; x++)
            {
                float dx = (x - r) / r, dy = (y - r) / r;
                float d = Mathf.Sqrt(dx * dx + dy * dy);
                float a = Mathf.Clamp01(1f - d);
                a = a * a * (3f - 2f * a);
                p[y * boyut + x] = new Color32(255, 255, 255, (byte)Mathf.RoundToInt(a * 255f));
            }
            t.SetPixels32(p);
            t.Apply(false, false);
            return t;
        }
    }
}
