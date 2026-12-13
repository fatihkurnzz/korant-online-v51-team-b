// CSS @keyframes → örneklenebilir izler (savas_jetonlari.json "keyframes"; kullanan parçanın animation-* alanları).
// Desteklenen: opacity, transform (scale/translate/translateX/translateY/rotate/none), scale, letter-spacing,
// width (px / min(px, vw)), filter brightness, drop-shadow/box-shadow/text-shadow (parıltı 0→1 izi).
// Zamanlama işlevi CSS'teki gibi her kare aralığına ayrı uygulanır; eksik 0%/100% kareleri öğenin temel değerini alır.
// Örnekleme ayırmasızdır (Update'te çağrılabilir).
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text.RegularExpressions;

namespace Korant.Savas.Arayuz
{
    public enum KareOzelligi
    {
        Opaklik,
        Olcek,
        OtelemeX,
        OtelemeY,
        Donme,
        Parlaklik,
        HarfAraligi,
        GenislikPx,
        GenislikVw,
        Parilti,
    }

    [Serializable]
    public struct Zamanlama
    {
        public float x1, y1, x2, y2;
        public bool dogrusal;

        public static Zamanlama Coz(string css)
        {
            css = (css ?? "ease").Trim();
            switch (css)
            {
                case "linear": return new Zamanlama { dogrusal = true };
                case "ease": return Bezier(0.25f, 0.1f, 0.25f, 1f);
                case "ease-in": return Bezier(0.42f, 0f, 1f, 1f);
                case "ease-out": return Bezier(0f, 0f, 0.58f, 1f);
                case "ease-in-out": return Bezier(0.42f, 0f, 0.58f, 1f);
            }

            var m = Regex.Match(css, @"cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)");
            if (!m.Success) return Bezier(0.25f, 0.1f, 0.25f, 1f);
            return Bezier(F(m.Groups[1].Value), F(m.Groups[2].Value), F(m.Groups[3].Value), F(m.Groups[4].Value));
        }

        public static Zamanlama Bezier(float x1, float y1, float x2, float y2) => new Zamanlama { x1 = x1, y1 = y1, x2 = x2, y2 = y2 };

        static float F(string s) => float.Parse(s, NumberStyles.Float, CultureInfo.InvariantCulture);

        /// <summary>t∈[0,1] → yumuşatılmış ilerleme (y; bossIn gibi eğrilerde 1'i aşabilir).</summary>
        public float Uygula(float t)
        {
            if (dogrusal || t <= 0f || t >= 1f) return t;
            // x(u) = t için Newton + ikiye bölme
            float u = t;
            for (int i = 0; i < 8; i++)
            {
                float x = Egri(u, x1, x2) - t;
                if (Math.Abs(x) < 1e-5f) break;
                float d = Turev(u, x1, x2);
                if (Math.Abs(d) < 1e-6f) break;
                u -= x / d;
            }

            if (u < 0f || u > 1f || Math.Abs(Egri(u, x1, x2) - t) > 1e-3f)
            {
                float a = 0f, b = 1f;
                u = t;
                for (int i = 0; i < 30; i++)
                {
                    float x = Egri(u, x1, x2);
                    if (Math.Abs(x - t) < 1e-5f) break;
                    if (x < t) a = u;
                    else b = u;
                    u = (a + b) * 0.5f;
                }
            }

            return Egri(u, y1, y2);
        }

        static float Egri(float u, float p1, float p2)
        {
            float v = 1f - u;
            return 3f * v * v * u * p1 + 3f * v * u * u * p2 + u * u * u;
        }

        static float Turev(float u, float p1, float p2)
        {
            float v = 1f - u;
            return 3f * v * v * p1 + 6f * v * u * (p2 - p1) + 3f * u * u * (1f - p2);
        }
    }

    [Serializable]
    public sealed class KareIzi
    {
        public KareOzelligi ozellik;
        public List<float> anlar = new List<float>();
        public List<float> degerler = new List<float>();

        public void Ekle(float an, float deger)
        {
            int i = 0;
            while (i < anlar.Count && anlar[i] < an) i++;
            if (i < anlar.Count && Math.Abs(anlar[i] - an) < 1e-6f)
            {
                degerler[i] = deger;
                return;
            }

            anlar.Insert(i, an);
            degerler.Insert(i, deger);
        }

        /// <summary>t∈[0,1]; temel: öğenin animasyonsuz değeri (eksik uç kareler).</summary>
        public float Ornekle(float t, float temel, in Zamanlama z)
        {
            int n = anlar.Count;
            if (n == 0) return temel;
            float onceAn = 0f, onceDeger = temel;
            if (anlar[0] <= 0f) onceDeger = degerler[0];
            for (int i = 0; i <= n; i++)
            {
                float an = i < n ? anlar[i] : 1f;
                float deger = i < n ? degerler[i] : temel;
                if (i == n && anlar[n - 1] >= 1f) return degerler[n - 1];
                if (t <= an)
                {
                    if (an <= onceAn) return deger;
                    float u = z.Uygula((t - onceAn) / (an - onceAn));
                    return onceDeger + (deger - onceDeger) * u;
                }

                onceAn = an;
                onceDeger = deger;
            }

            return onceDeger;
        }
    }

    [Serializable]
    public sealed class KareAnimasyonu
    {
        public string ad;
        public List<KareIzi> izler = new List<KareIzi>();

        public KareIzi Iz(KareOzelligi o)
        {
            for (int i = 0; i < izler.Count; i++)
                if (izler[i].ozellik == o) return izler[i];
            return null;
        }

        KareIzi IzAl(KareOzelligi o)
        {
            var iz = Iz(o);
            if (iz != null) return iz;
            iz = new KareIzi { ozellik = o };
            izler.Add(iz);
            return iz;
        }

        static readonly Regex Islev = new Regex(@"([a-zA-Z-]+)\(([^()]*(?:\([^()]*\)[^()]*)*)\)");

        /// <summary>savas_jetonlari.json keyframes.&lt;ad&gt; ("kareler": [{"an": "0%" | "30%, 80%", "stil": "…"}]).</summary>
        public static KareAnimasyonu Coz(string ad, IEnumerable<(string an, string stil)> kareler)
        {
            var k = new KareAnimasyonu { ad = ad };
            foreach (var (anMetni, stil) in kareler)
            foreach (var anParca in anMetni.Split(','))
            {
                var a = anParca.Trim();
                float an = a == "from" ? 0f : a == "to" ? 1f : float.Parse(a.TrimEnd('%'), NumberStyles.Float, CultureInfo.InvariantCulture) / 100f;
                foreach (var bildirim in stil.Split(';'))
                {
                    int iki = bildirim.IndexOf(':');
                    if (iki < 0) continue;
                    var ozellik = bildirim.Substring(0, iki).Trim();
                    var deger = bildirim.Substring(iki + 1).Trim();
                    k.Bildirim(an, ozellik, deger);
                }
            }

            return k;
        }

        void Bildirim(float an, string ozellik, string deger)
        {
            switch (ozellik)
            {
                case "opacity":
                    IzAl(KareOzelligi.Opaklik).Ekle(an, Sayi(deger));
                    break;
                case "scale":
                    IzAl(KareOzelligi.Olcek).Ekle(an, Sayi(deger.Split(' ')[0]));
                    break;
                case "letter-spacing":
                    IzAl(KareOzelligi.HarfAraligi).Ekle(an, Px(deger));
                    break;
                case "width":
                    var m = Regex.Match(deger, @"min\(\s*([\d.]+)px\s*,\s*([\d.]+)vw\s*\)");
                    if (m.Success)
                    {
                        IzAl(KareOzelligi.GenislikPx).Ekle(an, Sayi(m.Groups[1].Value));
                        IzAl(KareOzelligi.GenislikVw).Ekle(an, Sayi(m.Groups[2].Value));
                    }
                    else
                    {
                        IzAl(KareOzelligi.GenislikPx).Ekle(an, Px(deger));
                        IzAl(KareOzelligi.GenislikVw).Ekle(an, deger.Trim() == "0" ? 0f : 1000f);
                    }

                    break;
                case "filter":
                    foreach (Match f in Islev.Matches(deger))
                    {
                        if (f.Groups[1].Value == "brightness") IzAl(KareOzelligi.Parlaklik).Ekle(an, Sayi(f.Groups[2].Value));
                        else if (f.Groups[1].Value == "drop-shadow") IzAl(KareOzelligi.Parilti).Ekle(an, 1f);
                    }

                    break;
                case "box-shadow":
                case "text-shadow":
                    IzAl(KareOzelligi.Parilti).Ekle(an, 1f);
                    break;
                case "transform":
                    if (deger == "none")
                    {
                        IzAl(KareOzelligi.Olcek).Ekle(an, 1f);
                        if (Iz(KareOzelligi.OtelemeX) != null) IzAl(KareOzelligi.OtelemeX).Ekle(an, 0f);
                        if (Iz(KareOzelligi.OtelemeY) != null) IzAl(KareOzelligi.OtelemeY).Ekle(an, 0f);
                        if (Iz(KareOzelligi.Donme) != null) IzAl(KareOzelligi.Donme).Ekle(an, 0f);
                        break;
                    }

                    foreach (Match f in Islev.Matches(deger))
                    {
                        var args = f.Groups[2].Value.Split(',');
                        switch (f.Groups[1].Value)
                        {
                            case "scale":
                                IzAl(KareOzelligi.Olcek).Ekle(an, Sayi(args[0]));
                                break;
                            case "translate":
                                if (args.Length > 0 && args[0].Trim().EndsWith("px")) IzAl(KareOzelligi.OtelemeX).Ekle(an, Px(args[0]));
                                if (args.Length > 1 && args[1].Trim().EndsWith("px")) IzAl(KareOzelligi.OtelemeY).Ekle(an, Px(args[1]));
                                else if (args.Length > 1 && args[1].Trim() == "0") IzAl(KareOzelligi.OtelemeY).Ekle(an, 0f);
                                break;
                            case "translateX":
                                IzAl(KareOzelligi.OtelemeX).Ekle(an, Px(args[0]));
                                break;
                            case "translateY":
                                IzAl(KareOzelligi.OtelemeY).Ekle(an, Px(args[0]));
                                break;
                            case "rotate":
                                IzAl(KareOzelligi.Donme).Ekle(an, Sayi(args[0].Replace("deg", "")));
                                break;
                        }
                    }

                    break;
            }
        }

        static float Sayi(string s) => float.Parse(s.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture);

        static float Px(string s)
        {
            s = s.Trim();
            if (s.EndsWith("px")) s = s.Substring(0, s.Length - 2);
            return Sayi(s);
        }
    }

    /// <summary>Bir parçada kullanılan animasyon (animation-name/-duration/-timing-function/-iteration-count/-delay).</summary>
    [Serializable]
    public sealed class ParcaAnimasyonu
    {
        public string anahtar; // bilesen@durum.parca
        public string ad;
        public float sure;
        public float gecikme;
        public bool sonsuz;
        public float sayim = 1;
        public Zamanlama zamanlama;

        /// <summary>Geçen süre (sn) → anahtar kare ilerlemesi [0,1]; hizBoleni JS'in süreyi hıza bölmesi için (açılış kartı).</summary>
        public float Ilerleme(float gecen, float hizBoleni = 1f)
        {
            float s = sure / Math.Max(1e-4f, hizBoleni);
            if (s <= 0f) return 1f;
            float t = (gecen - gecikme) / s;
            if (t <= 0f) return 0f;
            if (sonsuz) return t - (float)Math.Floor(t);
            if (t >= sayim) return 1f;
            return t - (float)Math.Floor(t);
        }

        public bool Bitti(float gecen, float hizBoleni = 1f) => !sonsuz && gecen - gecikme >= sure / Math.Max(1e-4f, hizBoleni) * sayim;
    }
}
