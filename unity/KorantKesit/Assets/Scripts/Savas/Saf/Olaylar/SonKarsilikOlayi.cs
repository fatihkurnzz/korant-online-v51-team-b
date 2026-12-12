namespace Korant.Savas
{
    /// <summary>{ t:'lastStand', u, overkill } — birim 1 canla son karşılığa kaldı (tekli PvP).</summary>
    public sealed class SonKarsilikOlayi : SavasOlayi
    {
        public SonKarsilikOlayi() : base(OlayTuru.SonKarsilik) { }

        public int Birim { get; internal set; }
        public double AsiriHasar { get; internal set; }
    }
}
