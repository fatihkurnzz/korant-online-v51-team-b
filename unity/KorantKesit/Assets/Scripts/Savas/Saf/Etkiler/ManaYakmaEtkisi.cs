namespace Korant.Savas
{
    /// <summary>{ k:'mpBurn', u, n } — u'nun manasından n yakıldı.</summary>
    public sealed class ManaYakmaEtkisi : SavasEtkisi
    {
        public ManaYakmaEtkisi() : base(EtkiTuru.ManaYakma) { }

        public double Miktar { get; internal set; }
    }
}
