using System;

namespace Korant.Savas.Efekt
{
    /// <summary>KaliteYonetici'nin kademeleriyle aynı sıra (Dusuk/Orta/Yuksek).</summary>
    public enum EfektKademesi : byte { Dusuk = 0, Orta = 1, Yuksek = 2 }

    /// <summary>Bir kalite kademesinin efekt bütçesi.</summary>
    [Serializable]
    public struct KademeAyari
    {
        /// <summary>Parçacık sayısı çarpanı (düşük 0,5).</summary>
        public float parcacikCarpani;
        /// <summary>Aynı anda en çok efekt (aşınca en eski erken biter).</summary>
        public int eszamanliEfekt;
        /// <summary>Aynı anda en çok efekt ışığı (0: ışık yok).</summary>
        public int isikSayisi;

        public KademeAyari(float parcacikCarpani, int eszamanliEfekt, int isikSayisi)
        {
            this.parcacikCarpani = parcacikCarpani;
            this.eszamanliEfekt = eszamanliEfekt;
            this.isikSayisi = isikSayisi;
        }
    }

    public static class EfektKademeleri
    {
        public static readonly string[] Adlar = { "Dusuk", "Orta", "Yuksek" };

        /// <summary>Varsayılan bütçe. Web: V14_MAX 4 şerit, düşük kademede parçacık ×0,6 (burada görev gereği ×0,5).</summary>
        public static KademeAyari Varsayilan(EfektKademesi k)
        {
            switch (k)
            {
                case EfektKademesi.Dusuk: return new KademeAyari(0.5f, 4, 0);
                case EfektKademesi.Orta: return new KademeAyari(0.75f, 6, 1);
                default: return new KademeAyari(1f, 8, 2);
            }
        }

        /// <summary>
        /// QualitySettings seviyesinden kademe. Önce ad (KaliteYonetici.KademeAdlari ile aynı: Dusuk/Orta/Yuksek; Low/Medium/High
        /// da tanınır), ad tanınmazsa sıra: 3 seviyede 0/1/2, başka sayıda oransal. Seviye geçersizse Orta.
        /// </summary>
        public static EfektKademesi Cozumle(string ad, int seviye, int seviyeSayisi)
        {
            if (!string.IsNullOrEmpty(ad))
            {
                if (Esit(ad, "Dusuk") || Esit(ad, "Düşük") || Esit(ad, "Low") || Esit(ad, "Very Low")) return EfektKademesi.Dusuk;
                if (Esit(ad, "Orta") || Esit(ad, "Medium")) return EfektKademesi.Orta;
                if (Esit(ad, "Yuksek") || Esit(ad, "Yüksek") || Esit(ad, "High") || Esit(ad, "Very High") || Esit(ad, "Ultra")) return EfektKademesi.Yuksek;
            }
            if (seviyeSayisi <= 0 || seviye < 0 || seviye >= seviyeSayisi) return EfektKademesi.Orta;
            if (seviyeSayisi == 1) return EfektKademesi.Yuksek;
            float t = seviye / (float)(seviyeSayisi - 1);
            return t < 1f / 3f ? EfektKademesi.Dusuk : t <= 2f / 3f ? EfektKademesi.Orta : EfektKademesi.Yuksek;
        }

        static bool Esit(string a, string b) => string.Equals(a, b, StringComparison.OrdinalIgnoreCase);

        /// <summary>Kademeye göre parçacık sayısı: taban > 0 ise en az 1.</summary>
        public static int ParcacikSayisi(int taban, float carpan)
        {
            if (taban <= 0) return 0;
            int n = (int)Math.Round(taban * Math.Max(0f, carpan), MidpointRounding.AwayFromZero);
            return n < 1 ? 1 : n;
        }
    }
}
