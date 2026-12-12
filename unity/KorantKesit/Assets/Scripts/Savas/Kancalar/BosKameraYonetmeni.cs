namespace Korant.Savas
{
    /// <summary>Kamera kancası boşken: kamera sabit.</summary>
    public sealed class BosKameraYonetmeni : IKameraYonetmeni
    {
        public static readonly BosKameraYonetmeni Ornek = new BosKameraYonetmeni();

        public void Genel() { }
        public void Odakla(BirimGorunumu birim) { }
        public void Sarsinti(float siddet) { }
        public void Zafer() { }
    }
}
