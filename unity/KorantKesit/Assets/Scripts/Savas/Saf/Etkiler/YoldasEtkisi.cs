namespace Korant.Savas
{
    /// <summary>{ k:'pet', u, s:'atkUp'|'atkDown', v, t } — yoldaşın saldırı artışı (sahibine) ya da azalışı (hedefe).</summary>
    public sealed class YoldasEtkisi : SavasEtkisi
    {
        public YoldasEtkisi() : base(EtkiTuru.Yoldas) { }

        public string Durum { get; internal set; }
        public double Deger { get; internal set; }
        public int Sure { get; internal set; }
    }
}
