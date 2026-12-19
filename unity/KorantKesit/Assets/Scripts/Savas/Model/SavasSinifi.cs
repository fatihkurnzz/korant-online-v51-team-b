using Korant.Motor;

namespace Korant.Savas
{
    // hero.js weaponModel'deki boş el görseli eşya değildir. Kimliği ve artısı sıfır kalır.
    // Yalnız h0 savaş görünümü için; başka kahramana oyuncunun takımı taşınmaz.
    public readonly struct SavasSinifi
    {
        public readonly string Adres, Silah;
        public readonly DonanimParcasi Sag, Sol;
        public bool Kalkan => Sol?.taban == "w:shield:0";
        public string Anahtar => Adres+"|"+Silah+"|"+Sag?.id+"+"+Sag?.arti+"|"+Sol?.taban+"|"+Sol?.id+"+"+Sol?.arti;

        SavasSinifi(string adres,string silah,DonanimParcasi sag,DonanimParcasi sol)
        {
            Adres=adres;
            Silah=silah;
            Sag=sag;
            Sol=sol;
        }

        public static SavasSinifi Sec(BirimSablonu s,DonanimPlani p)
        {
            if(p?.mevcut==null || p.secimler==null || p.secimler.Length!=0 ||
                p.mevcut.Length>13 || !s.KendiKahramani(p.halk,p.sinif))return default;
            var g=p.gorunus;
            if(g!=null && (g.gender!=p.cins || g.cls!=p.sinif || g.race!=p.halk))return default;
            var (adres,tur)=(p.halk,p.sinif,p.cins) switch
            {
                ("sancak","rogue","f") => ("modeller/ElenthaAvci.glb","dagger"),
                ("sancak","priest","m") => ("modeller/ElenthaSifaci.glb","mace"),
                ("ocak","mage","m") => ("modeller/KragmirBuyucu.glb","staff"),
                _ => (null,null)
            };
            if(adres==null || (!string.IsNullOrEmpty(s.SilahModeli) && s.SilahModeli!=tur))return default;
            DonanimParcasi sag=null,sol=null;
            for(int i=0;i<p.mevcut.Length;i++)
            {
                var e=p.mevcut[i];
                if(e==null || e.id<=0 || string.IsNullOrEmpty(e.taban))return default;
                for(int j=0;j<i;j++)
                    if(p.mevcut[j].id==e.id || p.mevcut[j].yuva==e.yuva)return default;
                switch(e.yuva)
                {
                    case "wr":
                        if(e.taban!="w:"+tur+":0")return default;
                        sag=e;
                        break;
                    case "wl":
                        if(!(tur=="dagger" && e.taban=="w:dagger:0" || tur=="mace" && e.taban=="w:shield:0"))return default;
                        sol=e;
                        break;
                    case "helm": case "chest": case "legs": case "gloves": case "boots":
                    case "ear1": case "ear2": case "neck": case "ring1": case "ring2": case "belt": break;
                    default:return default;
                }
            }
            if(s.Kalkan!=(sol?.taban=="w:shield:0") ||
                !string.IsNullOrEmpty(s.SolSilahModeli) && (sol?.taban!="w:dagger:0" || s.SolSilahModeli!="dagger"))return default;
            return new SavasSinifi(adres,tur,sag,sol);
        }
    }
}
