namespace Korant.Savas
{
    // Yalnız oynatılan işaretler. Vuruş, merminin isabeti ve kalkan ayrı zamanlardadır.
    public static class SavasSesi
    {
        // Web sfx.js v51Muzik. Özel karşılaşmanın ezgisini boss dalgasında da koru.
        public static string Muzik(string kip, int bolge, bool gece, bool boss) => kip switch {
            "arena" or "live" or "feud" or "duel" or "pk" => "m09_pvp_arena",
            "banner" or "anit" => "m10_sancak_anit",
            "siege" => "m11_hisar_kusatma",
            "nobet" => "m12_kristal_nobeti",
            "clanboss" or "baskin" => "m08_dunya_baskini",
            "destan" or "yemin" or "worm" => "m13_hikaye_destan",
            _ when boss => "m07_boss",
            "depth" or "rift" or "kule" or "seal" => "m06_zindan",
            "well" or "akin" => "m03_acik_dunya_kesif",
            _ => bolge >= 4 || gece ? "m04_acik_dunya_karanlik" : "m05_pve_farm"
        };

        public static string Silah(string tur, string sinif) => tur switch {
            "dagger"=>"hit.dagger", "axe"=>"hit.axe", "mace"=>"hit.mace",
            "bow" or "xbow"=>"swing.bow", "spear"=>"hit.spear", "staff"=>"cast.arcane",
            _=>sinif=="mage"?"cast.arcane":"hit.sword"
        };

        public static string Dalga(DalgaOlayi dalga,BirimKatalogu katalog,bool atlandi)
        {
            if(atlandi) return null;
            return BossDalgasi(dalga,katalog)?"bt.boss":dalga.No>0?"bt.wave":null;
        }

        public static bool BossDalgasi(DalgaOlayi dalga,BirimKatalogu katalog)
        {
            for(int i=0;i<dalga.Kimlikler.Count;i++)
                if(katalog.Bul(dalga.Kimlikler[i],out var b) && b.Boss) return true;
            return false;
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
                    return Silah(kaynak.SilahTuru,kaynak.Sinif);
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
