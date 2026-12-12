namespace Korant.Savas
{
    /// <summary>Katı olmayan ayrıştırmada tanınmayan olay. Oynatıcı görselleştirmez ama atlamaz: uyarı olarak raporlanır.</summary>
    public sealed class BilinmeyenOlay : SavasOlayi
    {
        public BilinmeyenOlay() : base(OlayTuru.Bilinmeyen) { }

        public string HamTur { get; internal set; }
    }
}
