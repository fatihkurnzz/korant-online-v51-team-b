namespace Korant.Savas
{
    /// <summary>{ k:'resist', u, s } — durum tutmadı.</summary>
    public sealed class DirencEtkisi : SavasEtkisi
    {
        public DirencEtkisi() : base(EtkiTuru.Direnc) { }

        public string Durum { get; internal set; }
    }
}
