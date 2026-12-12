namespace Korant.Savas
{
    /// <summary>Oyuncunun seçimi: [beceriId, hedefId]. İksir: BeceriId "@hp" / "@mp", HedefId 0. Hedef gerektirmeyen beceride 0.</summary>
    public sealed class OyuncuSecimi
    {
        public OyuncuSecimi(string beceriId, int hedefId)
        {
            BeceriId = beceriId;
            HedefId = hedefId;
        }

        public string BeceriId { get; }
        public int HedefId { get; }

        public static OyuncuSecimi Iksir(string tur) => new OyuncuSecimi(tur == "mp" || tur == "@mp" ? "@mp" : "@hp", 0);

        public override string ToString() => "[" + BeceriId + ", " + HedefId + "]";
    }
}
