namespace Korant.Savas
{
    /// <summary>Katı olmayan ayrıştırmada tanınmayan etki (katı kipte istisna).</summary>
    public sealed class BilinmeyenEtki : SavasEtkisi
    {
        public BilinmeyenEtki() : base(EtkiTuru.Bilinmeyen) { }

        public string HamTur { get; internal set; }
    }
}
