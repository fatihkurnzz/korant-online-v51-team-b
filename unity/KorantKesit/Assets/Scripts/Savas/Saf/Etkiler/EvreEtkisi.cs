namespace Korant.Savas
{
    /// <summary>{ k:'phase', u, text } — boss yeni evreye geçti (metin oyun verisinden, Türkçe).</summary>
    public sealed class EvreEtkisi : SavasEtkisi
    {
        public EvreEtkisi() : base(EtkiTuru.Evre) { }

        public string Metin { get; internal set; }
    }
}
