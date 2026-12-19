// battle.js birim kimliklerini (sınıf/hizip, yaratık kimliği, özel birimler) KarakterTanimi'na eşler. Anahtarların tam listesi
// unity/tools/karakter_kimlikleri.mjs → Assets/_Korant/Savas/karakter_kimlikleri.json. Çözüm sırası:
//   kahraman: "sinif:<cls>:<faction>" → "sinif:<cls>" → varsayilanKahraman
//   yaratık : "mob:<id>" → (boss ise varsayilanBoss) → varsayilanCanavar
//   anıt    : "ozel:anit" → varsayilanOzel
using System;
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    [CreateAssetMenu(menuName = "Korant/Savaş/Sınıf Görsel Haritası", fileName = "SinifGorselHaritasi")]
    public sealed class SinifGorselHaritasi : ScriptableObject
    {
        [Serializable]
        public sealed class Kayit
        {
            [SerializeField] private string anahtar;
            [SerializeField] private KarakterTanimi tanim;
            [Tooltip("Açıksa renk/ikincilRenk tanımdakinin yerine geçer (aynı yer tutucu modeli farklı boyamak için).")]
            [SerializeField] private bool renkUstune;
            [SerializeField] private Color renk = Color.white;
            [SerializeField] private Color ikincilRenk = Color.gray;
            [SerializeField] private float olcekCarpani = 1f;

            public Kayit() { }

            public Kayit(string anahtar, KarakterTanimi tanim, bool renkUstune, Color renk, Color ikincilRenk, float olcekCarpani)
            {
                this.anahtar = anahtar;
                this.tanim = tanim;
                this.renkUstune = renkUstune;
                this.renk = renk;
                this.ikincilRenk = ikincilRenk;
                this.olcekCarpani = olcekCarpani;
            }

            public string Anahtar => anahtar;
            public KarakterTanimi Tanim => tanim;
            public bool RenkUstune => renkUstune;
            public Color Renk => renk;
            public Color IkincilRenk => ikincilRenk;
            public float OlcekCarpani => olcekCarpani > 0f ? olcekCarpani : 1f;
        }

        public const string OnekSinif = "sinif:";
        public const string KulKurdu = "ozel:kul_kurdu";
        public const string OnekMob = "mob:";
        public const string Anit = "ozel:anit";

        [SerializeField] private Kayit[] kayitlar = Array.Empty<Kayit>();
        [SerializeField] private KarakterTanimi varsayilanKahraman;
        [SerializeField] private KarakterTanimi varsayilanCanavar;
        [SerializeField] private KarakterTanimi varsayilanBoss;
        [SerializeField] private KarakterTanimi varsayilanOzel;

        Dictionary<string, Kayit> _dizin;

        public IReadOnlyList<Kayit> Kayitlar => kayitlar;

        public bool Bul(string anahtar, out Kayit kayit)
        {
            if (_dizin == null) DiziniKur();
            kayit = null;
            return anahtar != null && _dizin.TryGetValue(anahtar, out kayit) && kayit.Tanim != null;
        }

        // Çanta ve savaş aynı tam donanım eşleşmesini arar. Eksik bağda eski görünüm yolu korunur.
        public bool DonanimBul(Korant.Motor.DonanimPlani plan, out Kayit bulunan)
        {
            bulunan = null;
            if (plan == null || (plan.cins != "f" && plan.cins != "m") ||
                (plan.halk != "ocak" && plan.halk != "sancak") || string.IsNullOrEmpty(plan.sinif)) return false;
            bool Uygun(string ad, out Kayit k) => Bul(ad, out k) && k.Tanim.Prefab &&
                k.Tanim.Prefab.TryGetComponent<DonanimTakimi>(out var takim) && takim.Uygun(plan);
            string sinif = OnekSinif + plan.sinif;
            string halk = sinif + ":" + plan.halk;
            return Uygun(halk + ":" + plan.cins, out bulunan) ||
                Uygun(halk, out bulunan) || Uygun(sinif, out bulunan) ||
                (ElDonanimi.Destekler(plan) && (Bul(halk,out bulunan) || Bul(sinif,out bulunan)) &&
                 !bulunan.Tanim.Prefab && bulunan.Tanim.ModelAdresi=="modeller/Xbot.glb");
        }

        // Şimdi ve Dene farklı diziler taşır. Savaşın tek bir takımla
        // çalışan çözümüne yalnız ekranda seçilen parçaların kopyasını ver.
        public bool Vitrin(Korant.Motor.DonanimPlani plan, Korant.Motor.DonanimParcasi[] parcalar,
            out GorunumCozumu cozum)
        {
            cozum=default;
            if(plan==null || parcalar==null || parcalar.Length>13) return false;
            var g=plan.gorunus;
            if(g!=null && (g.gender!=plan.cins || g.cls!=plan.sinif || g.race!=plan.halk)) return false;
            var tek=new Korant.Motor.DonanimPlani {
                halk=plan.halk, sinif=plan.sinif, cins=plan.cins, gorunus=g?.Kopya(),
                mevcut=(Korant.Motor.DonanimParcasi[])parcalar.Clone(),
                secimler=Array.Empty<Korant.Motor.DonanimSecimi>()
            };
            bool kalkan=false;
            foreach(var e in tek.mevcut)
            {
                // Eski savaşçı modelleri yalnız elleri çözebilir. Bu yola girmeden
                // önce zırh ve takı dahil her parçanın sınıfını ve yuvasını doğrula.
                if(e==null || e.id<=0) return false;
                var parca=SavasParcasi.Bul(e.taban);
                if(!parca.Eslesir(tek.sinif,e.yuva)) return false;
                if(e.yuva=="wl") kalkan=parca.Tur=="shield";
            }
            cozum=Coz(BirimSablonu.Onizleme(tek.halk,tek.sinif,tek.cins,kalkan),tek);
            return cozum.Tanim && cozum.Donanim!=null;
        }

        bool SavasDonanimiBul(ref Korant.Motor.DonanimPlani plan, out Kayit k)
        {
            if (DonanimBul(plan, out k)) return true;
            plan = ElDonanimi.SavasElleri(plan);
            return DonanimBul(plan, out k);
        }

        /// <summary>Şablonun görünümü. Hiçbir şey bulunamazsa Tanim null (çağıran ilkel yedek kurar ve uyarır).</summary>
        public GorunumCozumu Coz(BirimSablonu s, Korant.Motor.DonanimPlani plan = null)
        {
            if (s == null) return Sonuc("varsayilan:canavar", null, varsayilanCanavar);
            Kayit k;
            if (s.Taraf == 'N' || s.Anahtar == "anit")
                return Bul(Anit, out k) ? Sonuc(Anit, k, null) : Sonuc("varsayilan:ozel", null, varsayilanOzel);
            if (s.Kahraman)
            {
                var sinif = SavasSinifi.Sec(s,plan);
                if (sinif.Adres!=null && (Bul(OnekSinif+s.Sinif+":"+s.Hizip,out k) || Bul(OnekSinif+s.Sinif,out k)) &&
                    !k.Tanim.Prefab && k.Tanim.ModelAdresi=="modeller/Xbot.glb")
                {
                    var c = Sonuc(k.Anahtar,k,null);
                    float boy = plan.gorunus?.height ?? 1f;
                    if (!(boy >= .94f && boy <= 1.06f)) boy = 1f;
                    return new GorunumCozumu(c.Anahtar,c.Tanim,c.Renk,c.IkincilRenk,c.Olcek*boy,plan,null,sinif);
                }
                // Eski el takımı yalnız silahları taşır. Zırh kimliğini süzmeden sakla.
                var tamPlan=plan;
                if (plan != null && s.KendiKahramani(plan.halk, plan.sinif) &&
                    SavasDonanimiBul(ref plan, out k))
                {
                    var c = Sonuc(k.Anahtar, k, null);
                    float boy = plan.gorunus?.height ?? 1f;
                    if (!(boy >= 0.94f && boy <= 1.06f)) boy = 1f;
                    return new GorunumCozumu(c.Anahtar, c.Tanim, c.Renk, c.IkincilRenk, c.Olcek * boy, plan, zirh:tamPlan);
                }
                // Yapay zekâ ve karşı takım h0 anahtarını paylaşabiliyor.
                // Yalnız birimin kendi savaş şablonunu kullan. Özel prefabı koru.
                if((plan==null || s.Taraf=='B' || s.YapayZeka || s.Anahtar!="h0") &&
                    (Bul(OnekSinif+s.Sinif+":"+s.Hizip,out k) || Bul(OnekSinif+s.Sinif,out k)) &&
                    !k.Tanim.Prefab && k.Tanim.ModelAdresi=="modeller/Xbot.glb")
                {
                    var kadro=SavasSinifi.Kadro(s,out var kumas);
                    if(kadro.Adres!=null)
                    {
                        var c=Sonuc(k.Anahtar,k,null);
                        return new GorunumCozumu(c.Anahtar,c.Tanim,c.Renk,c.IkincilRenk,c.Olcek,sinif:kadro,zirh:kumas);
                    }
                }
                string a1 = s.Hizip != null ? OnekSinif + s.Sinif + ":" + s.Hizip : null;
                if (a1 != null && Bul(a1, out k)) return Sonuc(a1, k, null);
                string a2 = OnekSinif + s.Sinif;
                if (Bul(a2, out k)) return Sonuc(a2, k, null);
                return Sonuc("varsayilan:kahraman", null, varsayilanKahraman);
            }
            if (s.Mob != null)
            {
                if (s.KulKurdu && Bul(KulKurdu, out k))
                    return Sonuc(KulKurdu, k, null);
                string a = OnekMob + s.Mob;
                if (Bul(a, out k))
                {
                    var c = Sonuc(a, k, null);
                    if (!k.Tanim.Prefab && string.IsNullOrEmpty(k.Tanim.ModelAdresi) &&
                        Bul(SuruGorunumu.Kaynak(a), out var kaynak) && kaynak.Tanim.Prefab)
                        return new GorunumCozumu(a, c.Tanim, c.Renk, c.IkincilRenk, c.Olcek, null, kaynak.Tanim);
                    return c;
                }
            }
            if (s.Boss && varsayilanBoss != null) return Sonuc("varsayilan:boss", null, varsayilanBoss);
            return Sonuc("varsayilan:canavar", null, varsayilanCanavar);
        }

        static GorunumCozumu Sonuc(string anahtar, Kayit k, KarakterTanimi varsayilan)
        {
            var t = k != null ? k.Tanim : varsayilan;
            if (t == null) return new GorunumCozumu(anahtar, null, Color.white, Color.gray, 1f);
            bool ustune = k != null && k.RenkUstune;
            return new GorunumCozumu(anahtar, t, ustune ? k.Renk : t.Renk, ustune ? k.IkincilRenk : t.IkincilRenk, t.Olcek * (k != null ? k.OlcekCarpani : 1f));
        }

        void DiziniKur()
        {
            _dizin = new Dictionary<string, Kayit>(StringComparer.Ordinal);
            if (kayitlar == null) return;
            for (int i = 0; i < kayitlar.Length; i++)
            {
                var k = kayitlar[i];
                if (k == null || string.IsNullOrEmpty(k.Anahtar)) continue;
                if (_dizin.ContainsKey(k.Anahtar)) Debug.LogWarning("[SinifGorselHaritasi] aynı anahtar iki kez: " + k.Anahtar, this);
                _dizin[k.Anahtar] = k;
            }
        }

        void OnValidate() => _dizin = null;

        void OnEnable() => _dizin = null;

        /// <summary>Editör üreticisi için.</summary>
        public void Ayarla(Kayit[] yeniKayitlar, KarakterTanimi kahraman, KarakterTanimi canavar, KarakterTanimi boss, KarakterTanimi ozel)
        {
            kayitlar = yeniKayitlar ?? Array.Empty<Kayit>();
            varsayilanKahraman = kahraman;
            varsayilanCanavar = canavar;
            varsayilanBoss = boss;
            varsayilanOzel = ozel;
            _dizin = null;
        }
    }
}
