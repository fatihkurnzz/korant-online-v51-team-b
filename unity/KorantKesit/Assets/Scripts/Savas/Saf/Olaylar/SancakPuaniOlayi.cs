namespace Korant.Savas
{
    /// <summary>{ t:'bannerPoint', n, winner } — Sancak kipinde n. turun kazananı ('A' | 'B' | 'D').</summary>
    public sealed class SancakPuaniOlayi : SavasOlayi
    {
        public SancakPuaniOlayi() : base(OlayTuru.SancakPuani) { }

        public int Dalga { get; internal set; }
        public string Kazanan { get; internal set; }
        public string Duyuru => (Dalga+1)+". nokta · "+(Kazanan=="A"?"Zafer":Kazanan=="B"?"Yenilgi":"Berabere");
    }
}
