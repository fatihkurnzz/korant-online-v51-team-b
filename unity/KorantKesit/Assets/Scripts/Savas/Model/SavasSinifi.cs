using Korant.Motor;

namespace Korant.Savas
{
    // hero.js weaponModel'deki boş el görseli eşya değildir. Kimliği ve artısı sıfır kalır.
    // Yalnız h0 savaş görünümü için; başka kahramana oyuncunun takımı taşınmaz.
    public readonly struct SavasSinifi
    {
        public readonly string Adres, Silah, Halk, Cins, Meslek;
        public readonly DonanimParcasi Sag, Sol;
        public SavasParcasi SagParca => SavasParcasi.Bul(Sag?.taban);
        public SavasParcasi SolParca => SavasParcasi.Bul(Sol?.taban);
        public bool Kalkan => SolParca.Tur=="shield";
        public string Anahtar => Halk+"|"+Cins+"|"+Meslek+"|"+Adres+"|"+Silah+"|"+Sag?.taban+"|"+Sag?.id+"+"+Sag?.arti+"|"+Sol?.taban+"|"+Sol?.id+"+"+Sol?.arti;

        SavasSinifi(string adres,string silah,DonanimParcasi sag,DonanimParcasi sol,DonanimPlani p)
        {
            Halk=p.halk; Cins=p.cins; Meslek=p.sinif;
            Adres=adres;
            Silah=silah;
            Sag=sag;
            Sol=sol;
        }

        public static SavasSinifi Sec(BirimSablonu s,DonanimPlani p)
        {
            if(s==null || p?.mevcut==null || p.secimler==null || p.secimler.Length!=0 ||
                p.mevcut.Length>13 || !s.KendiKahramani(p.halk,p.sinif))return default;
            var g=p.gorunus;
            if(g!=null && (g.gender!=p.cins || g.cls!=p.sinif || g.race!=p.halk))return default;
            var (adres,bos)=(p.halk,p.sinif,p.cins) switch
            {
                ("ocak","warrior","f") => (ElDonanimi.Kragmir,"none"),
                ("sancak","warrior","m") => (ElDonanimi.Elentha,"none"),
                ("ocak","warrior","m") => ("modeller/KragmirMuhafiz.glb","none"),
                ("ocak","rogue","m") => ("modeller/KragmirAvci.glb","dagger"),
                ("ocak","priest","m") => ("modeller/KragmirSaman.glb","mace"),
                ("sancak","mage","m") => ("modeller/ElenthaSifaci.glb","staff"),
                ("sancak","rogue","m") => ("modeller/ElenthaSifaci.glb","dagger"),
                ("sancak","rogue","f") => ("modeller/ElenthaAvci.glb","dagger"),
                ("sancak","priest","m") => ("modeller/ElenthaSifaci.glb","mace"),
                ("ocak","mage","m") => ("modeller/KragmirBuyucu.glb","staff"),
                ("sancak","warrior","f") => ("modeller/ElenthaAvci.glb","none"),
                ("sancak","mage","f") => ("modeller/ElenthaAvci.glb","staff"),
                ("sancak","priest","f") => ("modeller/ElenthaAvci.glb","mace"),
                ("ocak","rogue","f") => ("modeller/KragmirOrgu.glb","dagger"),
                ("ocak","mage","f") => ("modeller/KragmirOrgu.glb","staff"),
                ("ocak","priest","f") => ("modeller/KragmirOrgu.glb","mace"),
                _ => (null,null)
            };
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
