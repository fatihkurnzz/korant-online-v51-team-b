namespace Korant.Motor
{
    public readonly struct KayitliHamle
    {
        public readonly string Beceri;
        public readonly int Hedef;
        public readonly uint Nonce;
        internal KayitliHamle(string k, int h, uint n) { Beceri=k; Hedef=h; Nonce=n; }
    }

    // Bir seçim için tek son tarih. Kayıt tekrarında ve animasyon sırasında işlemez.
    public sealed class CanliHamleSaati
    {
        long son;
        public bool Etkin => son>0;
        public void Ac(long an,int saniye) => son=saniye>0?an+saniye*1000L:0;
        public long Kalan(long an) => DonemSaati.Saniye(son,an);
        public bool Doldu(long an) => Etkin && an>=son;
        public void Kapat() => son=0;
    }

    public sealed class YerelSavas
    {
        public int Id { get; }
        public bool Muhurlu { get; }
        public string Kip { get; }
        // Yalnız sunum. Kurulum, hamle ve kalıcı kayıt biçimine eklenmez.
        public string DonanimJson { get; internal set; }
        public bool KulKurdu { get; internal set; }
        public SeferDonusu SeferKarti { get; internal set; }
        public const string UzunSureAnahtari="korant.canli.uzun";
        public int HamleSaniyesi { get; internal set; }
        public int HamleSuresi(bool uzun) => HamleSaniyesi*(uzun?2:1);
        public bool EskiOrtak { get; internal set; }
        public string Oda { get; internal set; }
        public string Bitir { get; internal set; }
        // Ortak savaşta 0 sonuç bekleniyor, -1 sıra başka bir üyede.
        long hamleSonu;
        public long HamleSonu
        {
            get => System.Threading.Interlocked.Read(ref hamleSonu);
            internal set => System.Threading.Interlocked.Exchange(ref hamleSonu,value);
        }
        // ui-battle.js FAST_OFF ve combat.js ortak savaş kuralı.
        public bool HizSerbest => Kip switch {
            "arena" or "live" or "banner" or "siege" or "feud" or "duel" or "pk" or "anit" or "coop" => false,
            _ => !Muhurlu
        };
        public int Hiz(int tercih) => (int)OynatmaHizi(tercih);
        public float OynatmaHizi(float tercih) =>
            HizSerbest && (tercih==.7f || tercih==2f || tercih==3f) ? tercih : 1f;
        public string Kurulum { get; }
        public System.Collections.Generic.IReadOnlyList<KayitliHamle> Gecmis { get; }
        // Paket 0 açılıştır. N kayıtlı seçimde N. paket son hamlenin sonucudur.
        // Bu sonucun animasyonu ve bekleyen oyuncunun seçimi görünür kalmalı.
        public bool SessizGecis(int adimNo) => adimNo>=0 && adimNo<Gecmis.Count &&
            (Oda!=null || (Kip=="stage" && !Muhurlu));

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
