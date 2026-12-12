namespace Korant.Savas
{
    /// <summary>SavasYonetmeni'nin yaşam döngüsü aşaması.</summary>
    public enum SavasAsamasi
    {
        Bos,
        Yukleniyor,
        MotorBekleniyor,
        Oynatiliyor,
        SecimBekleniyor,
        Bitti,
        Hata,
    }
}
