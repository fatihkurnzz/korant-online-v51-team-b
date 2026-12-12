namespace Korant.Savas
{
    /// <summary>{ k:'heal', u, amt, hp } — şifa ya da can çalma.</summary>
    public sealed class SifaEtkisi : SavasEtkisi, ICanDegistiren
    {
        public SifaEtkisi() : base(EtkiTuru.Sifa) { }

        public double Miktar { get; internal set; }
        public double Can { get; internal set; }

        bool ICanDegistiren.Oldu => false;
    }
}
