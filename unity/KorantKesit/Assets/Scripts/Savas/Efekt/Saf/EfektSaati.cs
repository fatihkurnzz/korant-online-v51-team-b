using System;

namespace Korant.Savas.Efekt
{
    /// <summary>
    /// Hız ölçekleme. Efekt süreleri çizelge (oyun) saniyesidir: 2x hızda gerçek süre yarıya iner, parçacık sistemleri
    /// simulationSpeed = hız ile oynar. Oynat'ın döndürdüğü mermi süresi de çizelge saniyesidir (çekirdek hızı kendisi uygular).
    /// </summary>
    public static class EfektSaati
    {
        public const float EnAzHiz = 0.1f;
        public const float EnCokHiz = 4f;

        public static float Sinirla(float hiz) => float.IsNaN(hiz) ? 1f : Math.Min(EnCokHiz, Math.Max(EnAzHiz, hiz));

        /// <summary>Çizelge saatini gerçek dt ile ilerletir.</summary>
        public static float Ilerle(float gecen, float gercekDt, float hiz) => gecen + Math.Max(0f, gercekDt) * Sinirla(hiz);

        /// <summary>Çizelge süresinin gerçek saniye karşılığı.</summary>
        public static float GercekSure(float cizelgeSuresi, float hiz) => cizelgeSuresi / Sinirla(hiz);

        /// <summary>Parçacık ömrü (çizelge saniyesi) simulationSpeed ile oynanınca gerçek süre = ömür / hız.</summary>
        public static float SimulasyonHizi(float hiz) => Sinirla(hiz);
    }

    /// <summary>Mermi uçuş süresi (çizelge saniyesi).</summary>
    public static class MermiSuresi
    {
        /// <summary>
        /// <paramref name="sabit"/> &gt; 0 ise o (web: ok 0,26, büyük ok 0,18, büyü 0,34, gökten 0,4); değilse mesafe / hız,
        /// [enAz, enCok] aralığında. Sonuç çekirdeğin EnUzunMermi (1,2) sınırını aşmaz.
        /// </summary>
        public static float Hesapla(float mesafe, float hiz, float enAz, float enCok, float sabit, float enUzun = 1.2f)
        {
            float t;
            if (sabit > 0f) t = sabit;
            else if (hiz <= 0f) t = enAz;
            else t = Math.Min(enCok, Math.Max(enAz, Math.Max(0f, mesafe) / hiz));
            return Math.Min(enUzun, Math.Max(0f, t));
        }

        /// <summary>Yay yüksekliği (m): 4·t·(1-t)·yay; t = 0..1, en yüksek nokta ortada (web projectile arc).</summary>
        public static float YayYuksekligi(float t, float yay)
        {
            if (t <= 0f || t >= 1f) return 0f;
            return 4f * t * (1f - t) * yay;
        }
    }

    /// <summary>Birim boyuna göre efekt ölçeği (web: c.scale; insan boyu 1,8 m = 1).</summary>
    public static class BirimOlcegi
    {
        public const float TabanBoy = 1.8f;

        public static float Hesapla(float boy)
        {
            if (!(boy > 0f)) return 1f;
            return Math.Min(2.6f, Math.Max(0.6f, boy / TabanBoy));
        }
    }
}
