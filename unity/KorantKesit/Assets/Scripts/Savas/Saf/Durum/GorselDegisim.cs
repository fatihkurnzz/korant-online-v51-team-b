using System;

namespace Korant.Savas
{
    /// <summary>GorselDurum.Uygula'nın neyi değiştirdiği (arayüz bildirimleri için).</summary>
    [Flags]
    public enum GorselDegisim
    {
        Yok = 0,
        Can = 1,
        Mp = 2,
        Durumlar = 4,
        Oldu = 8,
        Dirildi = 16,
        Dalga = 32,
        Sira = 64,
        Bitti = 128,
        Silindi = 256,
        Ofke = 512,
    }
}
