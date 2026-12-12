namespace Korant.Savas
{
    /// <summary>
    /// Standart savaş animasyon seti (GECIS_REHBERI "Varlık yönetimi › 3B karakterler"): her sınıf aynı adlarla hazırlanır.
    /// Temel Animator Controller'daki durum adları AnimasyonAdlari.Ad() ile aynıdır.
    /// </summary>
    public enum AnimasyonAdi
    {
        Bekleme = 0,
        Hazirlik = 1,
        Saldiri1 = 2,
        Saldiri2 = 3,
        Buyu = 4,
        Vurulma = 5,
        Olum = 6,
        Dirilme = 7,
        Zafer = 8,
        Giris = 9,
    }
}
