namespace Korant.Savas
{
    /// <summary>Zaman çizelgesi işaretleri. Durum değiştirenler "atla"da da uygulanır; görseller atlanır.</summary>
    public enum IpucuTuru
    {
        // --- durum değiştirenler ---
        DalgaGirisi,
        SiraBasladi,
        Ofke,
        SureliEtki,
        HamleBasladi,
        EtkiUygulandi,
        Olum,
        IksirIcildi,
        SonKarsilik,
        AnitOlayi,
        SancakPuani,
        SavasBitti,
        AdimSonu,
        Bilinmeyen,
        // --- yalnız görsel ---
        SiraAtlandi,
        Yaklasma,
        AnimasyonBasladi,
        VurusAni,
        Donus,
        HamleBitti,
    }
}
