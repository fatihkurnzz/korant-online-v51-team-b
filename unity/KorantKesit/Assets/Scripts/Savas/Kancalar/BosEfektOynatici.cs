namespace Korant.Savas
{
    /// <summary>Efekt kancası boşken: hiçbir şey çizmez, süre 0.</summary>
    public sealed class BosEfektOynatici : IEfektOynatici
    {
        public static readonly BosEfektOynatici Ornek = new BosEfektOynatici();

        public float Oynat(string fxTuru, BirimGorunumu kaynakBirim, BirimGorunumu hedefBirim, BaglantiNoktasi baglamNoktasi, float siddet) => 0f;

        public void HizDegisti(float hiz) { }

        public void HepsiniDurdur() { }
    }
}
