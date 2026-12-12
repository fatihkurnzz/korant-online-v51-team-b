namespace Korant.Savas
{
    /// <summary>{ k:'st', u, s, t, v?, by? } — durum eklendi/yenilendi (s: content.js STATUS anahtarı).</summary>
    public sealed class DurumEtkisi : SavasEtkisi
    {
        public DurumEtkisi() : base(EtkiTuru.Durum) { }

        public string Durum { get; internal set; }

        /// <summary>Süre (tur).</summary>
        public int Sure { get; internal set; }

        /// <summary>v (kalkan miktarı vb.); yoksa null.</summary>
        public double? Deger { get; internal set; }

        /// <summary>by (himaye eden); yoksa 0.</summary>
        public int Kaynak { get; internal set; }
    }
}
