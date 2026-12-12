namespace Korant.Savas
{
    /// <summary>Adım sonunda motorun anlık görüntüsüyle görsel durum arasında bulunan ve düzeltilen fark.</summary>
    public readonly struct EsitlemeFarki
    {
        public EsitlemeFarki(int birim, EsitlemeAlani alan, double onceki, double yeni)
        {
            Birim = birim;
            Alan = alan;
            Onceki = onceki;
            Yeni = yeni;
        }

        public int Birim { get; }
        public EsitlemeAlani Alan { get; }
        public double Onceki { get; }
        public double Yeni { get; }

        public override string ToString() => "#" + Birim + " " + Alan + ": " + Onceki + " → " + Yeni;
    }
}
