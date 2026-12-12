// Tema stillerini uGUI / TMP nesnelerine uygulayan yardımcılar (bileşenler ortak kullanır).
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Arayuz.Bilesenler
{
    public static class TemaUygulayici
    {
        /// <summary>
        /// Yazı stili: yazı tipi + malzeme önayarı (paylaşılan), boyut, harf aralığı (em/100), satır yüksekliği, renk, hiza.
        /// TMP metni durum malzemesini paylaşamaz (SDF malzemesi): gri ton/parlaklık rengin kendisine uygulanır
        /// (CssFiltresi, W3C matrisi). Underlay rengi filtrelenmez (yaklaşık; raporlandı).
        /// </summary>
        public static void Yazi(TMP_Text t, YaziStili y, float griTon, float parlaklik, bool hizaUygula = true)
        {
            if (t == null || y == null || !y.Var) return;
            if (y.font != null && t.font != y.font) t.font = y.font;
            var malzeme = y.malzeme != null ? y.malzeme : y.font != null ? y.font.material : null;
            if (malzeme != null && t.fontSharedMaterial != malzeme) t.fontSharedMaterial = malzeme;
            t.fontSize = y.boyut;
            t.characterSpacing = y.karakterAraligi;
            if (!float.IsNaN(y.satirYuksekligi) && t.font != null && t.font.faceInfo.pointSize > 0)
            {
                var fi = t.font.faceInfo;
                t.lineSpacing = (float)TmpStilHesabi.SatirAraligi(y.satirYuksekligi, y.boyut, fi.lineHeight / fi.pointSize);
            }
            else t.lineSpacing = 0f;

            t.color = Donustur.Filtrele(y.renk, griTon, parlaklik);
            var stil = FontStyles.Normal;
            if (y.italik) stil |= FontStyles.Italic;
            if (y.kalin) stil |= FontStyles.Bold;
            t.fontStyle = stil;
            if (hizaUygula) t.alignment = y.hiza;
            t.raycastTarget = false;
        }

        /// <summary>Tema ölçüsünden LayoutElement (min/tercih). NaN alanlar dokunulmaz (-1 = layout'a bırak).</summary>
        public static void Yerlesim(LayoutElement le, ParcaStili s, bool tercihBoyut)
        {
            if (le == null || s == null) return;
            le.minWidth = float.IsNaN(s.enAz.x) ? -1f : s.enAz.x;
            le.minHeight = float.IsNaN(s.enAz.y) ? -1f : s.enAz.y;
            if (tercihBoyut)
            {
                le.preferredWidth = float.IsNaN(s.sabit.x) ? -1f : s.sabit.x;
                le.preferredHeight = float.IsNaN(s.sabit.y) ? -1f : s.sabit.y;
            }
        }

        /// <summary>CSS padding (üst, sağ, alt, sol; NaN = 0) → RectOffset.</summary>
        public static RectOffset Dolgu(ParcaStili s)
        {
            if (s == null) return new RectOffset();
            var d = s.dolgu;
            return new RectOffset(Tam(d.w), Tam(d.y), Tam(d.x), Tam(d.z));
        }

        static int Tam(float v) => float.IsNaN(v) ? 0 : Mathf.RoundToInt(v);

        public static void Doldur(RectTransform rt, Vector2 enAz = default, Vector2 enCok = default)
        {
            rt.anchorMin = Vector2.zero;
            rt.anchorMax = Vector2.one;
            rt.pivot = new Vector2(0.5f, 0.5f);
            rt.offsetMin = enAz;
            rt.offsetMax = enCok;
        }

        /// <summary>Durum malzemesini grafik listesine uygular (simge Image'ları vb.).</summary>
        public static void Malzeme(Graphic g, Material m)
        {
            if (g != null && !(g is TMP_Text)) g.material = m;
        }
    }
}
