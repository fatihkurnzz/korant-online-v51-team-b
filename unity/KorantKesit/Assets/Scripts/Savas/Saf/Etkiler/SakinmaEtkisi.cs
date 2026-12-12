namespace Korant.Savas
{
    /// <summary>{ k:'ward', u, s } — Sakınma (ward) `s` zararlısını savuşturdu ve tükendi.</summary>
    public sealed class SakinmaEtkisi : SavasEtkisi
    {
        public SakinmaEtkisi() : base(EtkiTuru.Sakinma) { }

        public string Durum { get; internal set; }
    }
}
