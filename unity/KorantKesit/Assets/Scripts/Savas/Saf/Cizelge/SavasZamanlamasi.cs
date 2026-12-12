using System;

namespace Korant.Savas
{
    /// <summary>
    /// Oynatmanın animasyon dışı süreleri (1x, saniye). Sonuca etkisi yoktur; yalnız temposu. SavasAyarlari'nda Inspector'dan ayarlanır.
    /// Vuruş zamanlaması bunlardan DEĞİL, animasyonun vuruş anından gelir.
    /// </summary>
    [Serializable]
    public sealed class SavasZamanlamasi
    {
        public float YaklasmaSuresi = 0.28f;
        public float DonusSuresi = 0.3f;
        /// <summary>Aynı hamlede farklı hedeflere uygulanan etkiler arası kaydırma.</summary>
        public float EtkiAraligi = 0.07f;
        public float TurBaslangici = 0.12f;
        public float TikAraligi = 0.3f;
        public float SiraAtlama = 0.45f;
        public float Ofke = 0.35f;
        public float Iksir = 0.55f;
        public float SonKarsilik = 0.8f;
        public float AnitOlayi = 0.45f;
        public float SancakPuani = 1.0f;
        public float Bitis = 0.4f;
        public float HamleSonu = 0.08f;
        /// <summary>Hedef tepkisini (vurulma/ölüm) beklemenin üst sınırı; ölüm animasyonu arkada sürerken sıra ilerler.</summary>
        public float EnUzunTepki = 0.6f;
        /// <summary>Efekt kancasının "vurus:*" için isteyebileceği en uzun ek bekleme (mermi uçuşu).</summary>
        public float EnUzunMermi = 1.2f;
    }
}
