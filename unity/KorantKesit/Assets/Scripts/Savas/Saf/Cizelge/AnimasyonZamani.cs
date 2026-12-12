namespace Korant.Savas
{
    /// <summary>Bir animasyonun 1x hızdaki süresi (saniye) ve vuruş anı (0–1, süreye oran).</summary>
    public readonly struct AnimasyonZamani
    {
        public AnimasyonZamani(float sure, float vurusAni)
        {
            Sure = sure < 0f ? 0f : sure;
            VurusAni = vurusAni < 0f ? 0f : vurusAni > 1f ? 1f : vurusAni;
        }

        public float Sure { get; }
        public float VurusAni { get; }

        /// <summary>Başlangıçtan vuruş anına kadar geçen süre.</summary>
        public float VurusSaniyesi => Sure * VurusAni;

        /// <summary>Vuruş anından sona kadar kalan süre.</summary>
        public float VurustanSonra => Sure - Sure * VurusAni;
    }
}
