namespace Korant.Savas
{
    // Hedef desteği olmayan sabit kameralar tekli çağrıyı kullanmayı sürdürür.
    public interface IIkiliOdak
    {
        void Odakla(BirimGorunumu kaynak, BirimGorunumu hedef);
    }

    /// <summary>Kamera kancası (sinematik kamera ajanı doldurur). Boşken sahnedeki kamera sabit kalır.</summary>
    public interface IKameraYonetmeni
    {
        /// <summary>Bütün savaş alanını gösteren genel çekim (dalga girişi, hamle sonu).</summary>
        void Genel();

        /// <summary>Hamle yapan birime odak.</summary>
        void Odakla(BirimGorunumu birim);

        /// <summary>Sarsıntı; siddet 0..1 (kritik 0,5, ölüm 0,6, boss evresi 1).</summary>
        void Sarsinti(float siddet);

        /// <summary>Savaş sonu (kazanan taraf zafer animasyonundayken).</summary>
        void Zafer();
    }
}
