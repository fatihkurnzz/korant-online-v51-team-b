// İki ekran boyutunda ölçülmüş (vitrin_duzeni.json: 880×406 ve 667×375) bir öğe dikdörtgeninden RectTransform
// çapa + ötelemesi çıkarır: her kenar için konum = çapa × ebeveynBoyutu + öteleme doğrusu iki ölçümden çözülür.
// Böylece prefab iki ölçülen boyutu birebir tutar, aradaki boyutlarda doğrusal ara değer verir.
// Metne göre boyutlanan öğelerde (ör. başlık) kenar doğrusu anlamsız çapa (0..1 dışı) verir → merkez çapası + sabit boyut.
// Uzunluklar birim; dikey eksende kenarlar ebeveynin ÜST kenarından aşağı ölçülür (vitrin kökeni).
using System;

namespace Korant.Arayuz.Bilesenler
{
    public struct CapaKenari
    {
        /// <summary>Ebeveyn boyutunun oranı (RectTransform anchor; dikeyde üstten).</summary>
        public double Capa;
        /// <summary>Birim (dikeyde üstten aşağı pozitif).</summary>
        public double Oteleme;

        public double Konum(double ebeveyn) => Capa * ebeveyn + Oteleme;
    }

    public struct CapaEkseni
    {
        public CapaKenari Bas, Son;
        /// <summary>Kenar doğrusu 0..1 dışına çıktı: merkez çapası + sabit boyut kullanıldı.</summary>
        public bool MerkezKipi;
    }

    public static class CapaUyumu
    {
        /// <summary>Çapa bu kadar yakınsa yüzdeye (0,01 adım) yuvarlanır: ölçümler 0,1 birim duyarlı.</summary>
        public const double YuvarlamaToleransi = 0.0015;
        const double TasmaToleransi = 0.02;

        /// <summary>Tek kenar: (a boyutunda konum, ebeveyn) + (b boyutunda konum, ebeveyn).</summary>
        public static CapaKenari Kenar(double konumA, double ebeveynA, double konumB, double ebeveynB)
        {
            if (Math.Abs(ebeveynA - ebeveynB) < 1e-6) return new CapaKenari { Capa = 0, Oteleme = konumA };
            double a = (konumA - konumB) / (ebeveynA - ebeveynB);
            double yuz = Math.Round(a * 100) / 100;
            if (Math.Abs(a - yuz) < YuvarlamaToleransi) a = yuz;
            // öteleme iki ölçümün ortalaması (yuvarlama sonrası kalan farkı paylaştırır)
            double b = (konumA - a * ebeveynA + konumB - a * ebeveynB) / 2;
            return new CapaKenari { Capa = a, Oteleme = b };
        }

        /// <summary>Bir eksen: öğenin [bas, bas+boyut] aralığı, ebeveynin başlangıcına göre, iki boyutta.</summary>
        public static CapaEkseni Eksen(double basA, double boyutA, double ebeveynA, double basB, double boyutB, double ebeveynB)
        {
            var e = new CapaEkseni
            {
                Bas = Kenar(basA, ebeveynA, basB, ebeveynB),
                Son = Kenar(basA + boyutA, ebeveynA, basB + boyutB, ebeveynB),
            };
            if (Gecerli(e.Bas.Capa) && Gecerli(e.Son.Capa) && e.Son.Capa >= e.Bas.Capa - 1e-9) return e;

            // merkez çapası, boyut a ölçümünden
            var m = Kenar(basA + boyutA / 2, ebeveynA, basB + boyutB / 2, ebeveynB);
            if (!Gecerli(m.Capa)) m = new CapaKenari { Capa = 0, Oteleme = basA + boyutA / 2 };
            return new CapaEkseni
            {
                Bas = new CapaKenari { Capa = m.Capa, Oteleme = m.Oteleme - boyutA / 2 },
                Son = new CapaKenari { Capa = m.Capa, Oteleme = m.Oteleme + boyutA / 2 },
                MerkezKipi = true,
            };
        }

        static bool Gecerli(double c) => c >= -TasmaToleransi && c <= 1 + TasmaToleransi;

        /// <summary>
        /// Unity RectTransform değerleri: (anchorMin, anchorMax, offsetMin, offsetMax); y ekseni yukarı.
        /// x: yatay eksen, y: dikey eksen (üstten ölçülmüş).
        /// </summary>
        public static (double minX, double minY, double maxX, double maxY, double offMinX, double offMinY, double offMaxX, double offMaxY) Unity(
            CapaEkseni x, CapaEkseni y) =>
            (x.Bas.Capa, 1 - y.Son.Capa, x.Son.Capa, 1 - y.Bas.Capa, x.Bas.Oteleme, -y.Son.Oteleme, x.Son.Oteleme, -y.Bas.Oteleme);
    }
}
