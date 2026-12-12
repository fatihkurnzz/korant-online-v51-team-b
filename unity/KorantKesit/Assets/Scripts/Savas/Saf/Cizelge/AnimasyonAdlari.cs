namespace Korant.Savas
{
    public static class AnimasyonAdlari
    {
        public const int Sayi = 10;

        static readonly string[] Adlar = { "bekleme", "hazirlik", "saldiri1", "saldiri2", "buyu", "vurulma", "olum", "dirilme", "zafer", "giris" };

        /// <summary>Animator durum adı / veri anahtarı (küçük harf, ASCII).</summary>
        public static string Ad(AnimasyonAdi a) => Adlar[(int)a];

        public static bool Coz(string ad, out AnimasyonAdi a)
        {
            for (int i = 0; i < Adlar.Length; i++)
            {
                if (string.Equals(Adlar[i], ad, System.StringComparison.OrdinalIgnoreCase)) { a = (AnimasyonAdi)i; return true; }
            }
            a = AnimasyonAdi.Bekleme;
            return false;
        }

        /// <summary>Döngülü animasyonlar (bitince kendiliğinden beklemeye dönmez).</summary>
        public static bool Dongulu(AnimasyonAdi a) => a == AnimasyonAdi.Bekleme || a == AnimasyonAdi.Giris;

        /// <summary>Son karesinde kalan animasyonlar (ölüm: dirilene kadar yerde).</summary>
        public static bool SondaKalir(AnimasyonAdi a) => a == AnimasyonAdi.Olum;
    }
}
