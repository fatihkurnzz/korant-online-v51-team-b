// Savaş birimlerinin malzemeleri. Varlık (SavasAyarlari) doluysa o kullanılır; boşsa çalışma anında URP gölgelendiricisi bulunur.
// Boyalı örnekler birim kurulurken (yüklemede) BİR kez üretilir; savaş sırasında malzeme üretilmez.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Korant.Savas
{
    public static class SavasMalzemeleri
    {
        static readonly int BaseColor = Shader.PropertyToID("_BaseColor");
        static readonly int EskiRenk = Shader.PropertyToID("_Color");
        static readonly int GltfRenk = Shader.PropertyToID("baseColorFactor");
        static readonly int Smoothness = Shader.PropertyToID("_Smoothness");
        static readonly int Surface = Shader.PropertyToID("_Surface");
        static readonly int Blend = Shader.PropertyToID("_Blend");
        static readonly int SrcBlend = Shader.PropertyToID("_SrcBlend");
        static readonly int DstBlend = Shader.PropertyToID("_DstBlend");
        static readonly int ZWrite = Shader.PropertyToID("_ZWrite");
        static readonly int Cull = Shader.PropertyToID("_Cull");

        static Material _govde, _halka;

        static bool Urp => GraphicsSettings.currentRenderPipeline != null;

        public static Shader Bul(params string[] adlar)
        {
            for (int i = 0; i < adlar.Length; i++)
            {
                var s = Shader.Find(adlar[i]);
                if (s != null) return s;
            }
            Debug.LogWarning("[Savas] gölgelendirici bulunamadı: " + string.Join(", ", adlar));
            return Shader.Find("Hidden/InternalErrorShader");
        }

        /// <summary>Boyanacak opak gövde şablonu.</summary>
        public static Material GovdeSablonu(SavasAyarlari a)
        {
            if (a != null && a.GovdeMalzemesi != null) return a.GovdeMalzemesi;
            if (_govde == null)
            {
                _govde = new Material(Urp ? Bul("Universal Render Pipeline/Lit", "Universal Render Pipeline/Simple Lit") : Bul("Standard", "Legacy Shaders/Diffuse")) { name = "SavasGovde" };
                if (_govde.HasProperty(Smoothness)) _govde.SetFloat(Smoothness, 0.25f);
            }
            return _govde;
        }

        /// <summary>Seçim halkası (saydam, ışıksız). Renk MaterialPropertyBlock ile verilir.</summary>
        public static Material HalkaSablonu(SavasAyarlari a)
        {
            if (a != null && a.HalkaMalzemesi != null) return a.HalkaMalzemesi;
            if (_halka == null)
            {
                _halka = new Material(Urp ? Bul("Universal Render Pipeline/Unlit", "Sprites/Default") : Bul("Sprites/Default")) { name = "SavasHalka" };
                SaydamYap(_halka);
            }
            return _halka;
        }

        /// <summary>Şablondan boyalı örnek (yükleme anında). olusanlar: birim yok edilirken temizlenmek üzere.</summary>
        public static Material Boyali(Material sablon, Color renk, List<Material> olusanlar)
        {
            var m = new Material(sablon) { name = sablon.name + "_boya" };
            RenkVer(m, renk);
            olusanlar?.Add(m);
            return m;
        }

        public static Color RenkOku(Material m)
        {
            if (m == null) return Color.white;
            if (m.HasProperty(BaseColor)) return m.GetColor(BaseColor);
            if (m.HasProperty(GltfRenk)) return m.GetColor(GltfRenk);
            if (m.HasProperty(EskiRenk)) return m.GetColor(EskiRenk);
            return Color.white;
        }

        public static void RenkVer(Material m, Color renk)
        {
            if (m == null) return;
            if (m.HasProperty(BaseColor)) m.SetColor(BaseColor, renk);
            if (m.HasProperty(GltfRenk)) m.SetColor(GltfRenk, renk);
            if (m.HasProperty(EskiRenk)) m.SetColor(EskiRenk, renk);
        }

        /// <summary>MaterialPropertyBlock ile renk (halka): aynı malzeme paylaşılır, ayırma yok.</summary>
        public static void BlokRengi(MaterialPropertyBlock b, Color renk)
        {
            b.SetColor(BaseColor, renk);
            b.SetColor(EskiRenk, renk);
        }

        /// <summary>URP Unlit/Lit saydamlığı (BaseShaderGUI.SetupMaterialBlendMode'un çalışma anı karşılığı).</summary>
        public static void SaydamYap(Material m)
        {
            if (m.HasProperty(Surface))
            {
                m.SetFloat(Surface, 1f);
                m.SetFloat(Blend, 0f);
                m.SetFloat(SrcBlend, (float)BlendMode.SrcAlpha);
                m.SetFloat(DstBlend, (float)BlendMode.OneMinusSrcAlpha);
                m.SetFloat(ZWrite, 0f);
                m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
                m.SetOverrideTag("RenderType", "Transparent");
                m.SetShaderPassEnabled("DepthOnly", false);
            }
            if (m.HasProperty(Cull)) m.SetFloat(Cull, (float)CullMode.Off);
            m.renderQueue = (int)RenderQueue.Transparent;
        }
    }
}
