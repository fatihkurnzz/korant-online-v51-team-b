namespace Korant.Savas
{
    /// <summary>Bir hamlenin nasıl oynatılacağı: hangi animasyon, hedefe atılınır mı.</summary>
    public readonly struct BeceriSunumu
    {
        public BeceriSunumu(AnimasyonAdi animasyon, bool yaklas)
        {
            Animasyon = animasyon;
            Yaklas = yaklas;
        }

        public AnimasyonAdi Animasyon { get; }
        public bool Yaklas { get; }
    }
}
