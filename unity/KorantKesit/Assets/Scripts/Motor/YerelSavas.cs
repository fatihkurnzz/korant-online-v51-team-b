namespace Korant.Motor
{
    public readonly struct KayitliHamle
    {
        public readonly string Beceri;
        public readonly int Hedef;
        public readonly uint Nonce;
        internal KayitliHamle(string k, int h, uint n) { Beceri=k; Hedef=h; Nonce=n; }
    }

    public sealed class YerelSavas
    {
        public int Id { get; }
        public string Kurulum { get; }
        public System.Collections.Generic.IReadOnlyList<KayitliHamle> Gecmis { get; }
        internal YerelSavas(int id, string kurulum, KayitliHamle[] gecmis)
        {
            Id=id;
            Kurulum=kurulum;
            Gecmis=System.Array.AsReadOnly(gecmis);
        }
    }
}
