using System;

namespace Korant.Arayuz.Bilesenler
{
    /// <summary>
    /// Görsel durum: jetonlardaki 47 durumun adları (bilesen@durum). Aynı ad bütün bileşenlerde aynı anlama gelir.
    /// </summary>
    public enum GorselDurum
    {
        Normal,
        Secili,
        Basili,
        DevreDisi,
        Kilitli,
        Iyi,
        G0,
        G1,
        G2,
        Normal2,
    }

    public static class GorselDurumAdlari
    {
        /// <summary>Jeton JSON'undaki durum adı.</summary>
        public static string JetonAdi(GorselDurum d)
        {
            switch (d)
            {
                case GorselDurum.Secili: return "secili";
                case GorselDurum.Basili: return "basili";
                case GorselDurum.DevreDisi: return "devre_disi";
                case GorselDurum.Kilitli: return "kilitli";
                case GorselDurum.Iyi: return "iyi";
                case GorselDurum.G0: return "g0";
                case GorselDurum.G1: return "g1";
                case GorselDurum.G2: return "g2";
                case GorselDurum.Normal2: return "normal2";
                default: return "normal";
            }
        }

        public static bool Coz(string ad, out GorselDurum d)
        {
            foreach (GorselDurum x in Enum.GetValues(typeof(GorselDurum)))
            {
                if (JetonAdi(x) != ad) continue;
                d = x;
                return true;
            }

            d = GorselDurum.Normal;
            return false;
        }

        /// <summary>Tema anahtarı: "bilesen@durum.parca" (TemaVarligi ve TemaBagla bu biçimi kullanır).</summary>
        public static string Anahtar(string bilesen, string durum, string parca) => bilesen + "@" + durum + "." + parca;
        public static string Anahtar(string bilesen, GorselDurum durum, string parca) => Anahtar(bilesen, JetonAdi(durum), parca);
    }

    /// <summary>Dokunma alanı: görsel küçük olsa da raycast alanı en az N birim (jeton genel.dokunma_alani.min_unity = 88).</summary>
    public static class DokunmaAlaniHesabi
    {
        /// <summary>Her yöne eklenecek pay (birim): (yatay, dikey). Görsel zaten büyükse 0.</summary>
        public static (double yatay, double dikey) Pay(double g, double yuk, double enAz) =>
            (Math.Max(0, (enAz - g) / 2), Math.Max(0, (enAz - yuk) / 2));
    }

    /// <summary>CSS yazı özelliklerinden TMP değerleri.</summary>
    public static class TmpStilHesabi
    {
        /// <summary>letter-spacing (px) → TMP characterSpacing (em/100 birimi).</summary>
        public static double KarakterAraligi(double harfAraligiPx, double yaziBoyutuPx) =>
            yaziBoyutuPx <= 0 ? 0 : harfAraligiPx / yaziBoyutuPx * 100;

        /// <summary>
        /// line-height (px) → TMP lineSpacing (em/100): TMP satır yüksekliği = yazı tipinin (lineHeight/pointSize) × boyut
        /// + lineSpacing/100 × boyut. fontSatirOrani = faceInfo.lineHeight / faceInfo.pointSize.
        /// </summary>
        public static double SatirAraligi(double satirYuksekligiPx, double yaziBoyutuPx, double fontSatirOrani) =>
            yaziBoyutuPx <= 0 || double.IsNaN(satirYuksekligiPx) ? 0 : (satirYuksekligiPx / yaziBoyutuPx - fontSatirOrani) * 100;

        /// <summary>
        /// text-shadow öteleme (birim) → TMP _UnderlayOffsetX/Y. TMP SDF shader'ında öteleme dokuda
        /// Off × _GradientScale piksel; doku pikseli ekranda boyut / örnekleme kadar. _GradientScale = dolgu + 1.
        /// CSS +y aşağı, TMP +y yukarı: işaret çevrilir. Sonuç [-1, 1]'e kırpılır. (Yaklaşık: _ScaleRatioC = 1 varsayılır.)
        /// </summary>
        public static (double x, double y) AltKatmanOteleme(double xBirim, double yBirim, double yaziBoyutuBirim, double ornekleme, double dolgu)
        {
            double olcek = DokuPikselBirim(yaziBoyutuBirim, ornekleme, dolgu);
            if (olcek <= 0) return (0, 0);
            return (Kirp(xBirim / olcek, -1, 1), Kirp(-yBirim / olcek, -1, 1));
        }

        /// <summary>text-shadow bulanıklığı (birim) → TMP _UnderlaySoftness (0..1; 1 = degrade aralığının tamamı).</summary>
        public static double AltKatmanYumusaklik(double bulaniklikBirim, double yaziBoyutuBirim, double ornekleme, double dolgu)
        {
            double olcek = DokuPikselBirim(yaziBoyutuBirim, ornekleme, dolgu);
            return olcek <= 0 ? 0 : Kirp(bulaniklikBirim / olcek, 0, 1);
        }

        /// <summary>_GradientScale doku pikselinin ekranda kapladığı birim.</summary>
        public static double DokuPikselBirim(double yaziBoyutuBirim, double ornekleme, double dolgu) =>
            ornekleme <= 0 ? 0 : (dolgu + 1) * yaziBoyutuBirim / ornekleme;

        /// <summary>CSS font-weight + aile → Assets/_Korant/Fonts dosya adı (TASARIM_JETONLARI.md "Yazı tipi eşlemesi").</summary>
        public static string YaziTipiDosyasi(string aile, int agirlik)
        {
            switch (aile)
            {
                case "Cinzel":
                    return agirlik >= 800 ? "Cinzel-Black" : "Cinzel-Bold";
                case "K11 Sans":
                    return "Roboto-Medium";
                default: // "Inter" (web'de Source Serif 4 dosyalarına bağlı) ve diğerleri
                    if (agirlik >= 700) return "SourceSerif4-Bold";
                    if (agirlik >= 600) return "SourceSerif4-SemiBold";
                    return "SourceSerif4-Regular";
            }
        }

        // Not: Inter 800 → SourceSerif4-Bold (700) web'deki gibi; TMP sentetik kalınlık (FontStyles.Bold) kullanılmaz.
        static double Kirp(double v, double a, double b) => v < a ? a : v > b ? b : v;
    }
}

namespace Korant.Arayuz.Bilesenler
{
    /// <summary>
    /// Sözde öğe (::before/::after) ve mutlak konumlu parçaların ebeveyn içindeki dikdörtgeni (CSS sol üst köken, birim).
    /// CSS 2.1 §10.3.7/§10.6.4: mutlak öğe ebeveynin dolgu kutusuna (kenarlık içi) göre yerleşir; left+right verilip
    /// width yoksa genişlik aradan çıkar; yalnız right varsa sağa yaslanır; hiçbiri yoksa statik konum (dolgu başı).
    /// Mutlak olmayan (satır içi) sözde öğe: dolgu kutusunun solunda, dikeyde ortalı.
    /// </summary>
    public static class SozdeYerlesim
    {
        public static (double x, double y, double g, double yuk) Hesapla(
            double ebeveynG, double ebeveynYuk, double[] ebeveynKenarlik, double[] ebeveynDolgu,
            bool mutlak, double[] konumTRBL, double genislik, double yukseklik, double[] kenarBosluguTRBL, double dogalG = 0, double dogalYuk = 0)
        {
            double kt = Ya(ebeveynKenarlik, 0), kr = Ya(ebeveynKenarlik, 1), kb = Ya(ebeveynKenarlik, 2), kl = Ya(ebeveynKenarlik, 3);
            double ox = kl, oy = kt, w = ebeveynG - kl - kr, h = ebeveynYuk - kt - kb;
            double mt = Ya(kenarBosluguTRBL, 0), mr = Ya(kenarBosluguTRBL, 1), mb = Ya(kenarBosluguTRBL, 2), ml = Ya(kenarBosluguTRBL, 3);
            if (!mutlak)
            {
                double g0 = double.IsNaN(genislik) ? dogalG : genislik, y0 = double.IsNaN(yukseklik) ? dogalYuk : yukseklik;
                double sol = ox + Ya(ebeveynDolgu, 3) + ml;
                return (sol, oy + (h - y0) / 2 + (mt - mb) / 2, g0, y0);
            }

            var (x, g) = Eksen(w, N(konumTRBL, 3), N(konumTRBL, 1), genislik, ml, mr, dogalG);
            var (y, yuk) = Eksen(h, N(konumTRBL, 0), N(konumTRBL, 2), yukseklik, mt, mb, dogalYuk);
            return (ox + x, oy + y, g, yuk);
        }

        static (double bas, double boy) Eksen(double kap, double bas, double son, double boy, double mBas, double mSon, double dogal)
        {
            bool b = !double.IsNaN(bas), s = !double.IsNaN(son), z = !double.IsNaN(boy);
            if (!z) boy = b && s ? kap - bas - son - mBas - mSon : dogal;
            if (b) return (bas + mBas, boy);
            if (s) return (kap - son - mSon - boy, boy);
            return (mBas, boy);
        }

        static double N(double[] d, int i) => d == null || d.Length <= i ? double.NaN : d[i];
        static double Ya(double[] d, int i) => d == null || d.Length <= i || double.IsNaN(d[i]) ? 0 : d[i];
    }
}
