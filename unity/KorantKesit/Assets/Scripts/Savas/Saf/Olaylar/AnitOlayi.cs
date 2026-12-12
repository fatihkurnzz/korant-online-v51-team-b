namespace Korant.Savas
{
    /// <summary>{ t:'bdw', k:'rise', u, hp } | { t:'bdw', k:'mend', u, amt, hp } | { t:'bdw', k:'round', n, of }</summary>
    public sealed class AnitOlayi : SavasOlayi, ICanDegistiren
    {
        public AnitOlayi() : base(OlayTuru.Anit) { }

        public AnitOlayTuru Cesit { get; internal set; }

        /// <summary>rise/mend: birim; round: 0.</summary>
        public int Birim { get; internal set; }

        public double Can { get; internal set; }
        public double Miktar { get; internal set; }
        public int Raunt { get; internal set; }
        public int Toplam { get; internal set; }

        bool ICanDegistiren.Oldu => false;
    }
}
