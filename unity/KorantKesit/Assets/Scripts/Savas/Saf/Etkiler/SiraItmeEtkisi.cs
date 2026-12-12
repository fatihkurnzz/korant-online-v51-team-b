namespace Korant.Savas
{
    /// <summary>{ k:'tm', u, v } — sıra çubuğu v kadar itildi (artı: öne, eksi: geri).</summary>
    public sealed class SiraItmeEtkisi : SavasEtkisi
    {
        public SiraItmeEtkisi() : base(EtkiTuru.SiraItme) { }

        public double Deger { get; internal set; }
    }
}
