namespace Korant.Savas
{
    /// <summary>Arayüze giden kısa bilgi (afiş/yazı). Struct: ayırma yok.</summary>
    public readonly struct SavasBildirimi
    {
        public SavasBildirimi(SavasBildirimTuru tur, BirimGorunumu birim, string metin, double deger = 0, double deger2 = 0)
        {
            Tur = tur;
            Birim = birim;
            Metin = metin;
            Deger = deger;
            Deger2 = deger2;
        }

        public SavasBildirimTuru Tur { get; }
        /// <summary>İlgili birim; yoksa null.</summary>
        public BirimGorunumu Birim { get; }
        public string Metin { get; }
        public double Deger { get; }
        public double Deger2 { get; }
    }
}
