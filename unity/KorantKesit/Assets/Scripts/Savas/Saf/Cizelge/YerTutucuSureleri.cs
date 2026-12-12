namespace Korant.Savas
{
    /// <summary>
    /// Klip yokken yer tutucu (kodla taklit) animasyonların süreleri ve vuruş anları. AnimasyonSeti'nde süre 0 ve klip yoksa bunlar
    /// kullanılır; YerTutucuAnimasyon aynı süreleri oynatır (zaman çizelgesi ile görüntü aynı saati kullanır).
    /// </summary>
    public static class YerTutucuSureleri
    {
        static readonly AnimasyonZamani[] Tablo =
        {
            new AnimasyonZamani(2.0f, 0f),     // bekleme (döngü)
            new AnimasyonZamani(0.35f, 1f),    // hazirlik
            new AnimasyonZamani(0.55f, 0.45f), // saldiri1: atılma, vuruş, geri dönüş
            new AnimasyonZamani(0.75f, 0.55f), // saldiri2: sıçrayıp indirme
            new AnimasyonZamani(0.8f, 0.6f),   // buyu: el kaldırma
            new AnimasyonZamani(0.35f, 0.2f),  // vurulma: geri sarsılma
            new AnimasyonZamani(0.9f, 1f),     // olum: devrilme
            new AnimasyonZamani(0.8f, 1f),     // dirilme: kalkma
            new AnimasyonZamani(1.2f, 0.5f),   // zafer: sevinç
            new AnimasyonZamani(0.9f, 1f),     // giris: sahneye giriş
        };

        public static AnimasyonZamani Al(AnimasyonAdi a) => Tablo[(int)a];
    }
}
