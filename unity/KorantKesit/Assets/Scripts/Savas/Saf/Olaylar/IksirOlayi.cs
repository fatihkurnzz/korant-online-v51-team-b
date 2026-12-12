namespace Korant.Savas
{
    /// <summary>{ t:'pot', u, k:'hp'|'mp', amt, hp, mp?, left }</summary>
    public sealed class IksirOlayi : SavasOlayi
    {
        public IksirOlayi() : base(OlayTuru.Iksir) { }

        public int Birim { get; internal set; }

        /// <summary>"hp" ya da "mp".</summary>
        public string Cesit { get; internal set; }

        public double Miktar { get; internal set; }
        public double Can { get; internal set; }
        public double? Mp { get; internal set; }
        public int Kalan { get; internal set; }
    }
}
