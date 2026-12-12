namespace Korant.Savas
{
    /// <summary>{ t:'skill', u, skill, target, fx[], mp? }</summary>
    public sealed class BeceriOlayi : HamleOlayi
    {
        public BeceriOlayi() : base(OlayTuru.Beceri) { }

        public string Beceri { get; internal set; }

        /// <summary>Seçilen hedef kimliği; hedef gerektirmeyen yetenekte 0.</summary>
        public int Hedef { get; internal set; }

        /// <summary>Bedel sonrası mana (manası olmayan birimde yok).</summary>
        public double? Mp { get; internal set; }
    }
}
