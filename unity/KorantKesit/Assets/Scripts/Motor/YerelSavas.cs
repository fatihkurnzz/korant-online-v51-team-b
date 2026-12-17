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
        public bool Muhurlu { get; }
        public string Kip { get; }
        // ui-battle.js FAST_OFF ve combat.js ortak savaş kuralı.
        public bool HizSerbest => Kip switch {
            "arena" or "live" or "banner" or "siege" or "feud" or "duel" or "pk" or "anit" or "coop" => false,
            _ => !Muhurlu
        };
        public int Hiz(int tercih) => HizSerbest && (tercih==2 || tercih==3) ? tercih : 1;
        public string Kurulum { get; }
        public System.Collections.Generic.IReadOnlyList<KayitliHamle> Gecmis { get; }
        internal YerelSavas(int id, string kurulum, KayitliHamle[] gecmis,bool muhurlu,string kip)
        {
            Id=id;
            Kip=kip;
            Muhurlu=muhurlu;
            Kurulum=kurulum;
            Gecmis=System.Array.AsReadOnly(gecmis);
        }
    }
}
