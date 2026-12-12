namespace Korant.Savas
{
    /// <summary>turn.ticks[] öğesi: { s:'burn'|'poison'|'bleed', amt, killed, hp } ya da { s:'regen', amt, hp }.</summary>
    public sealed class TikEtkisi : ICanDegistiren
    {
        public int Birim { get; internal set; }
        public string Durum { get; internal set; }
        public double Miktar { get; internal set; }
        public bool Oldu { get; internal set; }
        public double Can { get; internal set; }

        /// <summary>Yenilenme (regen) tıkı: can artar.</summary>
        public bool Iyilestirme => Durum == "regen";

        /// <summary>Turdaki sırası.</summary>
        public int Sira { get; internal set; }
    }
}
