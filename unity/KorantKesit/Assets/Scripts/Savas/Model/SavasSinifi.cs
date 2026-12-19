using Korant.Motor;

namespace Korant.Savas
{
    // hero.js weaponModel'deki boş el görseli eşya değildir. Kimliği ve artısı sıfır kalır.
    // Yalnız h0 savaş görünümü için; başka kahramana oyuncunun takımı taşınmaz.
    public readonly struct SavasSinifi
    {
        internal readonly bool Yashka;
        public readonly string Adres, Silah, Halk, Cins, Meslek;
        public readonly DonanimParcasi Sag, Sol;
        public SavasParcasi SagParca => SavasParcasi.Bul(Sag?.taban);
        public SavasParcasi SolParca => SavasParcasi.Bul(Sol?.taban);
        public bool Kalkan => SolParca.Tur=="shield";
        public string Anahtar => Halk+"|"+Cins+"|"+Meslek+"|"+Adres+"|"+Silah+"|"+Sag?.taban+"|"+Sag?.id+"+"+Sag?.arti+"|"+Sol?.taban+"|"+Sol?.id+"+"+Sol?.arti+(Yashka?"|yashka":"");

        SavasSinifi(string adres,string silah,DonanimParcasi sag,DonanimParcasi sol,DonanimPlani p,bool yashka=false)
        {
            Yashka=yashka;
            Halk=p.halk; Cins=p.cins; Meslek=p.sinif;
            Adres=adres;
            Silah=silah;
            Sag=sag;
            Sol=sol;
        }

        // Kimlik halk ve cinsiyetten gelir. Mesleği değiştirmek başı,
        // gövdeyi veya teni değiştirmez. İki savaşçıda aynı kimliğin
        // özel tutuş iskeleti korunur (balta ve iki elli kılıç).
        static (string,string) Beden(DonanimPlani p)
        {
            string silah=p.sinif switch {
                "warrior"=>"none", "rogue"=>"dagger", "mage"=>"staff", "priest"=>"mace",
                _=>null
            };
            if(silah==null)return (null,null);
            string adres=(p.halk,p.cins) switch
            {
                ("ocak","m")=>"modeller/KragmirMuhafiz.glb",
                ("ocak","f")=>p.sinif=="warrior"?ElDonanimi.Kragmir:"modeller/KragmirOrgu.glb",
                ("sancak","m")=>p.sinif=="warrior"?ElDonanimi.Elentha:"modeller/ElenthaSifaci.glb",
                ("sancak","f")=>"modeller/ElenthaAvci.glb",
                _=>null
            };
            return (adres,adres==null?null:silah);
        }

        // Kadro düzeninde yalnız wm ve wty bilinebilir. Buradaki parça sıfır
        // kimlikli bir çizim şablonudur. Kayıt ve envantere taşınmaz.
        static DonanimParcasi Cizim(string meslek,string yuva,string tip,string model)
        {
            string ad=tip switch
            {
                "axe1" or "axe2" or "sword2" or "sword" or "spear" or "lance" or "mace2" or
                "shield" or "staff" or "bow" or "xbow" or "dagger" or "mace" or "jamadar" => tip,
                _ => model switch
                {
                    "axe"=>"axe1", "scythe"=>"lance","club"=>"mace2",
                    "sword" or "spear" or "dagger" or "mace" or "staff" or "bow" => model,
                    _=>null
                }
            };
            if(ad==null || model=="none")return null;
            var taban=ad switch { "xbow"=>"w:xbow:4", "jamadar"=>"w:jamadar:1", _=>"w:"+ad+":0" };
            var parca=SavasParcasi.Bul(taban);
            if(!parca.Eslesir(meslek,yuva) || (!string.IsNullOrEmpty(model) && parca.Model!=model))return null;
            return new DonanimParcasi{taban=taban,yuva=yuva};
        }

        internal static SavasSinifi Kadro(BirimSablonu s,out DonanimPlani kumas)
        {
            kumas=null;
            if(!s.Kahraman || s.Taraf is not ('A' or 'B'))return default;
            // Eski kurulumda cinsiyet yok. Aynı sınıf her iki tarafta da tutarlı kalır.
            var p=new DonanimPlani{
                halk=s.Hizip is "ocak" or "sancak" ? s.Hizip : s.Taraf=='A'?"sancak":"ocak",
                sinif=s.Sinif,
                cins=s.Cinsiyet is "m" or "f"?s.Cinsiyet:s.Sinif=="rogue"?"f":"m",
                mevcut=System.Array.Empty<DonanimParcasi>(),
                secimler=System.Array.Empty<DonanimSecimi>()
            };
            var (adres,bos)=Beden(p);
            if(adres==null)return default;
            var sag=Cizim(s.Sinif,"wr",s.SilahTipi,s.SilahModeli??s.SilahTuru);
            var bicim=SavasParcasi.Bul(sag?.taban);
            var sol=bicim.El==2?null:s.Kalkan?Cizim(s.Sinif,"wl","shield","shield")
                :Cizim(s.Sinif,"wl",null,s.SolSilahModeli);
            kumas=p;
            return new SavasSinifi(adres,bicim.Model??bos,sag,sol,p,s.Yashka);
        }

        public static SavasSinifi Sec(BirimSablonu s,DonanimPlani p)
        {
            if(s==null || p?.mevcut==null || p.secimler==null || p.secimler.Length!=0 ||
                p.mevcut.Length>13 || !s.KendiKahramani(p.halk,p.sinif))return default;
            var g=p.gorunus;
            if(g!=null && (g.gender!=p.cins || g.cls!=p.sinif || g.race!=p.halk))return default;
            var (adres,bos)=Beden(p);
            if(adres==null)return default;
            DonanimParcasi sag=null,sol=null;
            for(int i=0;i<p.mevcut.Length;i++)
            {
                var e=p.mevcut[i];
                if(e==null || e.id<=0 || !SavasParcasi.Bul(e.taban).Eslesir(p.sinif,e.yuva))return default;
                for(int j=0;j<i;j++)
                    if(p.mevcut[j].id==e.id || p.mevcut[j].yuva==e.yuva)return default;
                if(e.yuva=="wr")sag=e;
                if(e.yuva=="wl")sol=e;
            }
            var r=SavasParcasi.Bul(sag?.taban);
            var l=SavasParcasi.Bul(sol?.taban);
            string tur=r.Model??bos;
            // Eski kısa/çift kılıç ve tahta kalkan düzeni kendi soketlerini kullanır.
            if(adres==ElDonanimi.Elentha && (sag==null || sag.taban=="w:sword:0" || sag.taban=="w:sword2:0") &&
               (sol==null || sol.taban=="w:sword:0" || sol.taban=="w:shield:0"))return default;
            if(adres==ElDonanimi.Kragmir && (sag==null || sag.taban=="w:sword:0" || sag.taban=="w:axe2:0") &&
               (sol==null || sol.taban=="w:shield:0"))return default;
            if((r.El==2 && sol!=null) ||
                !string.IsNullOrEmpty(s.SilahModeli) && s.SilahModeli!=tur ||
                s.Kalkan!=(l.Tur=="shield") ||
                !string.IsNullOrEmpty(s.SolSilahModeli) && (l.Tur=="shield" || s.SolSilahModeli!=l.Model))return default;
            return new SavasSinifi(adres,tur,sag,sol,p);
        }
    }
}
