namespace Korant.Savas
{
    // Yalnız oynatılan işaretler. Vuruş, merminin isabeti ve kalkan ayrı zamanlardadır.
    public static class SavasSesi
    {
        public static string Dalga(DalgaOlayi dalga,BirimKatalogu katalog,bool atlandi)
        {
            if(atlandi) return null;
            for(int i=0;i<dalga.Kimlikler.Count;i++)
                if(katalog.Bul(dalga.Kimlikler[i],out var b) && b.Boss) return "bt.boss";
            return dalga.No>0?"bt.wave":null;
        }

        public static string Sec(in Ipucu ip, BirimSablonu kaynak, BirimSablonu hedef, bool atlandi)
        {
            if(atlandi) return null;
            switch(ip.Tur)
            {
                case IpucuTuru.Ofke: return "bt.enrage";
                case IpucuTuru.Olum: return hedef?.Kahraman==true ? "hero.death" : "mob.death";
                case IpucuTuru.VurusAni:
                    if(!(ip.Olay is BeceriOlayi b) || kaynak==null) return null;
                    bool saldiri=false;
                    for(int i=0;i<b.Etkiler.Count;i++)
                    {
                        if(b.Etkiler[i] is HasarEtkisi hasar)
                        {
                            switch(hasar.Unsur)
                            {
                                case "fire": return "cast.fire";
                                case "ice": return "cast.ice";
                                case "bolt": return "cast.bolt";
                            }
                            saldiri=true;
                        }
                    }
                    if(!saldiri) return null;
                    if(!kaynak.Kahraman) return kaynak.Boss?"bt.stomp":"mob.attack";
                    return kaynak.SilahTuru switch {
                        "dagger"=>"hit.dagger","axe"=>"hit.axe","mace"=>"hit.mace",
                        "staff"=>"cast.arcane", _=>kaynak.Sinif=="mage"?"cast.arcane":"hit.sword"
                    };
                case IpucuTuru.EtkiUygulandi:
                    return ip.Etki switch {
                        HasarEtkisi h when h.Emilen>0=>"bt.absorb",
                        HasarEtkisi h when h.Kritik=>"bt.crit",
                        HasarEtkisi _=>hedef?.Kahraman==true?"hero.hit":"mob.hit",
                        SifaEtkisi _=>"bt.heal",
                        DirilisEtkisi _=>"bt.revive",
                        SakinmaEtkisi _=>"bt.resist",
                        ArindirmaEtkisi _=>"bt.cleanse",
                        EvreEtkisi _=>"bt.phase",
                        DurumEtkisi d when d.Durum=="shield"=>"bt.shield",
                        DurumEtkisi d when d.Durum=="poison"=>"bt.poison",
                        _=>null
                    };
                default: return null;
            }
        }

        public static string Sonuc(string kazanan)
            => kazanan=="A" ? "bt.victory" : kazanan=="B" ? "bt.defeat" : null;
    }
}
