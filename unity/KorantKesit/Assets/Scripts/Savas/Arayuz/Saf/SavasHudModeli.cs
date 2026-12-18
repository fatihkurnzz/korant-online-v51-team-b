// HUD görünüm modeli (motor/Unity bağımsız, net8'de sınanır). Kural (unity/tools/SAVAS_HUD_VERISI.md): ekran motorun
// son durumunu değil OYNATILAN olayın değerlerini gösterir — değerler ISavasArayuzu olaylarından (CanDegisti,
// DurumlarDegisti, SiraDegisti, DalgaDegisti) gelir; adım sonunda IpucuUygulayici.Esitlendi aynı olaylarla düzeltir.
// Model yalnız son gelen değeri tutar; görünümler değişiklik bayraklarına göre yazar (değişmeyen alan yeniden yazılmaz).
using System;
using System.Collections.Generic;

namespace Korant.Savas.Arayuz
{
    public sealed class HudBirimi
    {
        public int Id;
        public bool Dost; // taraf A
        public string Ad;
        public int Seviye;
        public bool Boss;
        public bool YapayZeka;
        public int Dalga = -1;
        public int Yuva;
        public double Can, CanMax, Mp, MpMax;
        public readonly List<string> Durumlar = new List<string>(8);
        public int EklenmeSirasi;
        public bool Olu => Can <= 0;
    }

    [Flags]
    public enum HudDegisiklik
    {
        Yok = 0,
        Can = 1,
        Mana = 2,
        Hedef = 4,
        Aktif = 8,
        Birimler = 16,
        Dalga = 32,
        Durum = 64,
        Oyuncu = 128,
    }

    public sealed class SavasHudModeli
    {
        readonly Dictionary<int, HudBirimi> _birimler = new Dictionary<int, HudBirimi>();
        readonly List<HudBirimi> _sirali = new List<HudBirimi>();
        int _sayac;

        public float DusukCanOrani = 0.3f;
        public int OyuncuId { get; private set; } = -1;
        public int AktifId { get; private set; } = -1;
        public int HedefId { get; private set; } = -1;
        /// <summary>Oyuncunun son seçtiği hedef (canlıysa hedef kartı onu gösterir).</summary>
        public int SeciliHedefId { get; private set; } = -1;
        /// <summary>Oyuncu tarafının son vurduğu düşman.</summary>
        public int SonVurulanId { get; private set; } = -1;
        /// <summary>0 tabanlı dalga (battle.js wave n); -1 bilinmiyor.</summary>
        public int Dalga { get; private set; } = -1;
        public int DalgaSayisi { get; private set; }

        public IReadOnlyList<HudBirimi> Birimler => _sirali;

        public HudBirimi Birim(int id) => id >= 0 && _birimler.TryGetValue(id, out var b) ? b : null;
        public HudBirimi Oyuncu => Birim(OyuncuId);
        public HudBirimi Hedef => Birim(HedefId);

        public HudDegisiklik Ekle(HudBirimi b)
        {
            if (b == null) return HudDegisiklik.Yok;
            if (_birimler.TryGetValue(b.Id, out var eski)) _sirali.Remove(eski);
            b.EklenmeSirasi = _sayac++;
            _birimler[b.Id] = b;
            _sirali.Add(b);
            var d = HudDegisiklik.Birimler;
            // oyuncu: ilk yapay zekâsız dost (BeceriSecimiIste gelince kesinleşir)
            if (OyuncuId < 0 && b.Dost && !b.YapayZeka)
            {
                OyuncuId = b.Id;
                d |= HudDegisiklik.Oyuncu;
            }

            return d | HedefGuncelle();
        }

        public HudDegisiklik Kaldir(int id)
        {
            if (!_birimler.TryGetValue(id, out var b)) return HudDegisiklik.Yok;
            _birimler.Remove(id);
            _sirali.Remove(b);
            var d = HudDegisiklik.Birimler;
            if (AktifId == id)
            {
                AktifId = -1;
                d |= HudDegisiklik.Aktif;
            }

            if (SeciliHedefId == id) SeciliHedefId = -1;
            if (SonVurulanId == id) SonVurulanId = -1;
            return d | HedefGuncelle();
        }

        public HudDegisiklik CanDegisti(int id, double can, double canMax, double mp, double mpMax)
        {
            var b = Birim(id);
            if (b == null) return HudDegisiklik.Yok;
            var d = HudDegisiklik.Yok;
            if (b.Can != can || b.CanMax != canMax) d |= HudDegisiklik.Can;
            if (b.Mp != mp || b.MpMax != mpMax) d |= HudDegisiklik.Mana;
            bool oluydu = b.Olu;
            b.Can = can;
            b.CanMax = canMax;
            b.Mp = mp;
            b.MpMax = mpMax;
            if (oluydu != b.Olu) d |= HedefGuncelle();
            return d;
        }

        public HudDegisiklik DurumlarDegisti(int id, IReadOnlyList<string> durumlar)
        {
            var b = Birim(id);
            if (b == null) return HudDegisiklik.Yok;
            bool ayni = durumlar != null && durumlar.Count == b.Durumlar.Count;
            for (int i = 0; ayni && i < durumlar.Count; i++) ayni = durumlar[i] == b.Durumlar[i];
            if (ayni || (durumlar == null && b.Durumlar.Count == 0)) return HudDegisiklik.Yok;
            b.Durumlar.Clear();
            if (durumlar != null)
                for (int i = 0; i < durumlar.Count; i++) b.Durumlar.Add(durumlar[i]);
            return HudDegisiklik.Durum;
        }

        public HudDegisiklik SiraDegisti(int id)
        {
            if (AktifId == id) return HudDegisiklik.Yok;
            AktifId = id;
            return HudDegisiklik.Aktif;
        }

        public HudDegisiklik DalgaDegisti(int dalga, int toplam)
        {
            if (Dalga == dalga && DalgaSayisi == toplam) return HudDegisiklik.Yok;
            Dalga = dalga;
            DalgaSayisi = toplam;
            return HudDegisiklik.Dalga | HedefGuncelle();
        }

        /// <summary>Seçim isteği oyuncu birimini kesinleştirir (çok oyunculu kurulumda sırası gelen kahraman).</summary>
        public HudDegisiklik OyuncuBelirle(int id)
        {
            if (OyuncuId == id || Birim(id) == null) return HudDegisiklik.Yok;
            OyuncuId = id;
            return HudDegisiklik.Oyuncu | HedefGuncelle();
        }

        public int BirincilHedef(string tur,IReadOnlyList<int> izin)
        {
            // combat.js ui.primary. Motor, tekil hedef istemeyen becerilerde boş liste verir.
            if(tur!="enemy" && tur!="ally" && tur!="dead") return 0;
            if(izin==null || izin.Count==0) return -1;
            if(tur=="dead") return izin[0];
            if(tur=="enemy")
            {
                for(int i=0;i<izin.Count;i++) if(izin[i]==HedefId) return HedefId;
                return izin[0];
            }
            int secilen=-1;
            double enAz=double.PositiveInfinity;
            for(int i=0;i<izin.Count;i++)
            {
                var b=Birim(izin[i]);
                if(b==null || b.CanMax<=0 || b.Olu) continue;
                double oran=b.Can/b.CanMax;
                if(oran<enAz) { enAz=oran;secilen=b.Id; }
            }
            return secilen;
        }

        public HudDegisiklik HedefSecildi(int id)
        {
            SeciliHedefId = id;
            return HedefGuncelle();
        }

        /// <summary>Hasar sayısı düşmana düştü (oyuncu tarafının vuruşu): hedef kartı yedeği.</summary>
        public HudDegisiklik Vuruldu(int id)
        {
            var b = Birim(id);
            if (b == null || b.Dost) return HudDegisiklik.Yok;
            SonVurulanId = id;
            return HedefGuncelle();
        }

        /// <summary>Hedef kartı kuralı: seçili canlı hedef → canlı boss → son vurulan canlı düşman → ilk canlı düşman (ekleme sırası).</summary>
        public HudDegisiklik HedefGuncelle()
        {
            int yeni = HedefHesapla();
            if (yeni == HedefId) return HudDegisiklik.Yok;
            HedefId = yeni;
            return HudDegisiklik.Hedef;
        }

        int HedefHesapla()
        {
            if (CanliDusman(Birim(SeciliHedefId))) return SeciliHedefId;
            for (int i = 0; i < _sirali.Count; i++)
                if (_sirali[i].Boss && CanliDusman(_sirali[i]))
                    return _sirali[i].Id;
            if (CanliDusman(Birim(SonVurulanId))) return SonVurulanId;
            for (int i = 0; i < _sirali.Count; i++)
                if (CanliDusman(_sirali[i]))
                    return _sirali[i].Id;
            return -1;
        }

        static bool CanliDusman(HudBirimi b) => b != null && !b.Dost && !b.Olu;

        public HudBirimi Boss
        {
            get
            {
                for (int i = 0; i < _sirali.Count; i++)
                    if (_sirali[i].Boss && !_sirali[i].Dost && !_sirali[i].Olu)
                        return _sirali[i];
                return null;
            }
        }

        public bool DusukCan(HudBirimi b) => b != null && b.CanMax > 0 && b.Can / b.CanMax < DusukCanOrani;

        /// <summary>Çubuk dolum oranı [0,1] (web: yüzde, 0,1 hassasiyet).</summary>
        public static float Oran(double deger, double enCok)
        {
            if (enCok <= 0) return 0f;
            double o = Math.Round(deger / enCok * 1000.0) / 1000.0;
            return (float)(o < 0 ? 0 : o > 1 ? 1 : o);
        }

        /// <summary>Gösterilen tamsayı (web sayiB: Math.round).</summary>
        public static long Tam(double v) => (long)Math.Round(v, MidpointRounding.AwayFromZero);
    }

    /// <summary>Beceri yuvası jeton durumu (beceri@temel|secili|kilitli|bos|mana_yetersiz|devre_disi|bekleme).</summary>
    public static class BeceriDurumlari
    {
        public const string Temel = "temel", Secili = "secili", Kilitli = "kilitli", Bos = "bos",
            ManaYetersiz = "mana_yetersiz", DevreDisi = "devre_disi", Bekleme = "bekleme";

        /// <summary>Öncelik: boş &gt; kilitli &gt; bekleme &gt; mana yetersiz &gt; devre dışı &gt; seçili &gt; temel.</summary>
        public static string Hesapla(bool bos, bool kilitli, int bekleme, int mpBedeli, double mp, bool kullanilabilir, bool secili)
        {
            if (bos) return Bos;
            if (kilitli) return Kilitli;
            if (bekleme > 0) return Bekleme;
            if (mpBedeli > 0 && mp < mpBedeli) return ManaYetersiz;
            if (!kullanilabilir) return DevreDisi;
            return secili ? Secili : Temel;
        }

        /// <summary>Tıklanabilir mi (web: disabled sınıfı yok).</summary>
        public static bool Tiklanir(string durum) => durum == Temel || durum == Secili;

        /// <summary>İksir düğmesi: iksir@can|mana|devre_disi.</summary>
        public static string Iksir(bool mana, int kalan, bool izin) => kalan > 0 && izin ? (mana ? "mana" : "can") : "devre_disi";
    }

    /// <summary>HasarSayisiTuru (Korant.Savas) adı → jeton sayi durumu ve kalıp kaynağı.</summary>
    public static class SayiTurleri
    {
        public static (string onEk,string ad,bool iyi) DurumMetni(KurulumMetaIcerigi meta,string kod,bool isaret)
        {
            string ad=kod;
            bool iyi=false;
            bool biliniyor=meta!=null && meta.Durum(kod,out ad,out iyi);
            string onEk=isaret && biliniyor ? (iyi?"+ ":"- ") : "";
            return (onEk,ad??kod,iyi);
        }

        /// <param name="renkli">false: web'deki gibi beyaz (efsun/süreli/durum ezilen kuralları); true: renkli önayar.</param>
        public static string Durum(string tur, bool renkli = false)
        {
            switch (tur)
            {
                case "Kritik": return "kritik";
                case "Zayiflik": return "zayif";
                case "SilahEtkisi": return "efsun";
                case "Emilen": return "emildi";
                case "Sureli": return "sureli_zehir";
                case "Sifa":
                case "Iksir":
                case "Onarim":
                    return "sifa";
                default: return "hasar"; // Hasar, ManaYakma (web ayrı sınıf yok)
            }
        }

        /// <summary>Web'de daha özgül #overlay .float kuralıyla beyaza ezilen durumlar (temel.css:475-478 / :1981).</summary>
        public static bool EzilenRenk(string durum) =>
            durum == "efsun" || durum == "patlatma" || durum == "durum_iyi" || durum == "durum_kotu" ||
            (durum != null && durum.StartsWith("sureli_", StringComparison.Ordinal));

        /// <summary>Kalıp kaynağı (jeton örnek metni) bu durum için hangi durumda: emildi sayısal örnek yok → hasar_kalkanli'nin "◈ −n" kısmı.</summary>
        public static string KalipDurumu(string durum) => durum == "emildi" ? "hasar_kalkanli" : durum;
    }
}
