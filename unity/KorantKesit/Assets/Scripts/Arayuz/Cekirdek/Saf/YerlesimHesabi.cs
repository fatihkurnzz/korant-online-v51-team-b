namespace Korant.Arayuz
{
    /// <summary>
    /// Tuval ölçüsünden yerleşim durumunu hesaplar. Profil önceliği: CokDar (web .tiny) &gt; Dar (web .narrow) &gt; Genis.
    /// Not: Match=1 (yüksekliğe göre ölçek) olduğundan mantıksal yükseklik hep ~812'dir; Kisa pratikte her cihazda açıktır
    /// (web'in 880×406 ana tasarımı da .short'tur) ve profili belirleyen asıl etken en-boy oranıdır: 16:9 (1444 birim) ve 4:3
    /// (1083 birim) Dar'a düşer, 19.5:9 ve üstü Genis kalır. CokDar yalnız güvenli alan dikeyde 96 birimden fazlasını yerse oluşur.
    /// </summary>
    public static class YerlesimHesabi
    {
        public static YerlesimDurumu Hesapla(float genislik, float yukseklik, float guvenliDikeyPay, in YerlesimEsikleri esik)
        {
            if (guvenliDikeyPay < 0) guvenliDikeyPay = 0;
            float serbest = yukseklik - guvenliDikeyPay;
            bool kisa = yukseklik <= esik.KisaYukseklik;
            bool dar = genislik < esik.DarGenislik;
            bool cokDar = serbest < esik.CokDarSerbestYukseklik;
            var profil = cokDar ? ProfilTuru.CokDar : dar ? ProfilTuru.Dar : ProfilTuru.Genis;
            return new YerlesimDurumu(profil, genislik, yukseklik, serbest, kisa, dar, cokDar);
        }

        public static YerlesimDurumu Hesapla(float genislik, float yukseklik, float guvenliDikeyPay = 0f)
        {
            return Hesapla(genislik, yukseklik, guvenliDikeyPay, YerlesimEsikleri.Web);
        }

        /// <summary>Match=1 tuvalde ekran piksel ölçüsünden mantıksal genişlik: referans yükseklik × en-boy oranı.</summary>
        public static float MantiksalGenislik(float ekranGenislik, float ekranYukseklik, float referansYukseklik = 812f)
        {
            return ekranYukseklik <= 0 ? 0 : referansYukseklik * ekranGenislik / ekranYukseklik;
        }
    }
}
