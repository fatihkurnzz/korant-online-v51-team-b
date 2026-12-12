namespace Korant.Savas
{
    /// <summary>Hamle olayının fx[] öğesi. Birim: etkinin uygulandığı birim (`u`).</summary>
    public abstract class SavasEtkisi
    {
        protected SavasEtkisi(EtkiTuru tur) { Tur = tur; }

        public EtkiTuru Tur { get; }

        public int Birim { get; internal set; }

        /// <summary>fx[] içindeki sırası.</summary>
        public int Sira { get; internal set; }

        /// <summary>Etkinin ait olduğu hamle olayı.</summary>
        public HamleOlayi Olay { get; internal set; }
    }
}
