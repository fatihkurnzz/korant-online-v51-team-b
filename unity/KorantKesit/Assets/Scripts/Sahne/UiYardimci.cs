// uGUI'yi kodla kurmak için küçük yardımcılar (koyu fantastik tema: koyu paneller, altın kenarlar).
using System;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public static class UiYardimci
    {
        public static readonly Color PanelRengi = new Color(0.07f, 0.06f, 0.06f, 0.88f);
        public static readonly Color DugmeRengi = new Color(0.16f, 0.12f, 0.10f, 0.95f);
        public static readonly Color DugmeSecili = new Color(0.36f, 0.25f, 0.12f, 0.98f);
        public static readonly Color Altin = new Color(0.86f, 0.68f, 0.32f, 1f);
        public static readonly Color AltinSoluk = new Color(0.55f, 0.43f, 0.22f, 1f);
        public static readonly Color YaziRengi = new Color(0.95f, 0.91f, 0.82f, 1f);
        public static readonly Color ManaRengi = new Color(0.45f, 0.68f, 1f, 1f);

        static Font font;

        public static Font Font
        {
            get
            {
                if (font == null) font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
                return font;
            }
        }

        public static RectTransform Rect(string ad, Transform ebeveyn)
        {
            var go = new GameObject(ad, typeof(RectTransform));
            go.layer = 5; // UI
            var rt = (RectTransform)go.transform;
            rt.SetParent(ebeveyn, false);
            return rt;
        }

        public static void Yerlestir(RectTransform rt, Vector2 anchor, Vector2 pivot, Vector2 konum, Vector2 boyut)
        {
            rt.anchorMin = anchor;
            rt.anchorMax = anchor;
            rt.pivot = pivot;
            rt.anchoredPosition = konum;
            rt.sizeDelta = boyut;
        }

        public static void Doldur(RectTransform rt, float kenar = 0f)
        {
            rt.anchorMin = Vector2.zero;
            rt.anchorMax = Vector2.one;
            rt.pivot = new Vector2(0.5f, 0.5f);
            rt.offsetMin = new Vector2(kenar, kenar);
            rt.offsetMax = new Vector2(-kenar, -kenar);
        }

        public static Image Panel(string ad, Transform ebeveyn, Color renk, bool altinKenar = false, bool isinHedefi = false)
        {
            var rt = Rect(ad, ebeveyn);
            var img = rt.gameObject.AddComponent<Image>();
            img.color = renk;
            img.raycastTarget = isinHedefi;
            if (altinKenar)
            {
                var o = rt.gameObject.AddComponent<Outline>();
                o.effectColor = Altin;
                o.effectDistance = new Vector2(2f, -2f);
            }
            return img;
        }

        public static Text Yazi(string ad, Transform ebeveyn, string metin, int boy, Color renk, TextAnchor hiza = TextAnchor.MiddleCenter, bool golge = true)
        {
            var rt = Rect(ad, ebeveyn);
            var t = rt.gameObject.AddComponent<Text>();
            t.font = Font;
            t.text = metin;
            t.fontSize = boy;
            t.color = renk;
            t.alignment = hiza;
            t.raycastTarget = false;
            t.supportRichText = true;
            t.horizontalOverflow = HorizontalWrapMode.Wrap;
            t.verticalOverflow = VerticalWrapMode.Overflow;
            if (golge)
            {
                var o = rt.gameObject.AddComponent<Outline>();
                o.effectColor = new Color(0f, 0f, 0f, 0.85f);
                o.effectDistance = new Vector2(1.5f, -1.5f);
            }
            return t;
        }

        public static Button Dugme(string ad, Transform ebeveyn, string metin, int yaziBoyu, Action tik, out Text yazi)
        {
            var img = Panel(ad, ebeveyn, DugmeRengi, true, true);
            var b = img.gameObject.AddComponent<Button>();
            b.targetGraphic = img;
            var cb = b.colors;
            cb.normalColor = Color.white;
            cb.highlightedColor = new Color(1.15f, 1.1f, 1f, 1f);
            cb.pressedColor = new Color(0.75f, 0.7f, 0.6f, 1f);
            cb.disabledColor = new Color(0.45f, 0.45f, 0.45f, 0.8f);
            cb.colorMultiplier = 1.2f;
            b.colors = cb;
            if (tik != null) b.onClick.AddListener(() => tik());
            yazi = Yazi("Yazi", img.transform, metin, yaziBoyu, YaziRengi);
            Doldur(yazi.rectTransform, 4f);
            return b;
        }

        /// <summary>Soldan dolan çubuk (dolgu, anchorMax.x ile).</summary>
        public static RectTransform Cubuk(string ad, Transform ebeveyn, Color renk)
        {
            var img = Panel(ad, ebeveyn, renk);
            var rt = img.rectTransform;
            rt.anchorMin = new Vector2(0f, 0f);
            rt.anchorMax = new Vector2(1f, 1f);
            rt.pivot = new Vector2(0f, 0.5f);
            rt.offsetMin = new Vector2(1f, 1f);
            rt.offsetMax = new Vector2(-1f, -1f);
            return rt;
        }

        public static void CubukAyarla(RectTransform dolgu, float oran)
        {
            oran = Mathf.Clamp01(oran);
            var a = dolgu.anchorMax;
            if (Mathf.Abs(a.x - oran) < 0.0005f) return;
            dolgu.anchorMax = new Vector2(oran, a.y);
        }
    }
}
