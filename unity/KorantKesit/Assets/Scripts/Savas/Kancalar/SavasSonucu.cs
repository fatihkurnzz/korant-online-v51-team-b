namespace Korant.Savas
{
    /// <summary>Savaş sonu: motorun summary() çıktısı.</summary>
    public sealed class SavasSonucu
    {
        public SavasSonucu(string kazanan, object ozet)
        {
            Kazanan = kazanan;
            Ozet = ozet;
        }

        /// <summary>'A' (oyuncu), 'B', 'D' (berabere).</summary>
        public string Kazanan { get; }

        /// <summary>battle.summary(): Dictionary&lt;string,object&gt; (winner, turns, wave, deaths, kills, hpFrac, …).</summary>
        public object Ozet { get; }

        public bool OyuncuKazandi => Kazanan == "A";
    }
}
