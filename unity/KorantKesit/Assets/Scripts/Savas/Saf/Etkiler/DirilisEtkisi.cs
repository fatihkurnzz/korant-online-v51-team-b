namespace Korant.Savas
{
    /// <summary>{ k:'revive', u, hp }</summary>
    public sealed class DirilisEtkisi : SavasEtkisi, ICanDegistiren
    {
        public DirilisEtkisi() : base(EtkiTuru.Dirilis) { }

        public double Can { get; internal set; }

        bool ICanDegistiren.Oldu => false;
    }
}
