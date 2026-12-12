namespace Korant.Savas
{
    /// <summary>Zaman çizelgesinin birim başına animasyon süreleri ve beceri sunumu kaynağı (sahnede BirimGorunumu verisi).</summary>
    public interface IZamanlamaSaglayici
    {
        /// <summary>Birimin bu animasyonu 1x hızda ne kadar sürer, vuruş anı nerede.</summary>
        AnimasyonZamani Animasyon(int birimId, AnimasyonAdi ad);

        /// <summary>Birimin bu beceriyi nasıl oynatacağı.</summary>
        BeceriSunumu Sunum(int birimId, string beceriId, in HamleNiteligi nitelik);
    }
}
