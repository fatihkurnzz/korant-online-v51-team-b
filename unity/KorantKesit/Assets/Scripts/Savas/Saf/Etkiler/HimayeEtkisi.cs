namespace Korant.Savas
{
    /// <summary>{ k:'guard', u, for, amt, abs, killed, hp } — u (himaye eden) `for` adına hasar aldı.</summary>
    public sealed class HimayeEtkisi : SavasEtkisi, ICanDegistiren
    {
        public HimayeEtkisi() : base(EtkiTuru.Himaye) { }

        public int Korunan { get; internal set; }
        public double Miktar { get; internal set; }
        public double Emilen { get; internal set; }
        public bool Oldu { get; internal set; }
        public double Can { get; internal set; }
    }
}
