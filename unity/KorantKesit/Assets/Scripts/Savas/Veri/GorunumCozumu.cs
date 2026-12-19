using UnityEngine;

namespace Korant.Savas
{
    /// <summary>Bir birim şablonu için çözülmüş görünüm: tanım + (varsa) kayda özgü renk/ölçek.</summary>
    public readonly struct GorunumCozumu
    {
        public GorunumCozumu(string anahtar, KarakterTanimi tanim, Color renk, Color ikincilRenk, float olcek, Korant.Motor.DonanimPlani donanim = null, KarakterTanimi iskelet = null, SavasSinifi sinif = default, Korant.Motor.DonanimPlani zirh = null)
        {
            Donanim = donanim;
            Zirh = zirh ?? donanim;
            Iskelet = iskelet;
            Sinif = sinif;
            Anahtar = anahtar;
            Tanim = tanim;
            Renk = renk;
            IkincilRenk = ikincilRenk;
            Olcek = olcek;
        }

        /// <summary>Eşleşen harita anahtarı ("sinif:warrior:ocak", "mob:bandikut", "ozel:anit", "varsayilan:canavar" …).</summary>
        public Korant.Motor.DonanimPlani Zirh { get; }
        public Korant.Motor.DonanimPlani Donanim { get; }
        public string Anahtar { get; }
        public KarakterTanimi Tanim { get; }
        // Yalnız gövde ve klipler ödünç alınır. Saldırı türü ve kimlik Tanim'da kalır.
        public SavasSinifi Sinif { get; }
        public KarakterTanimi Iskelet { get; }
        public Color Renk { get; }
        public Color IkincilRenk { get; }
        /// <summary>Tanım ölçeğiyle çarpılmış son ölçek.</summary>
        public float Olcek { get; }

        // Aynı tür tanımını paylaşan yaratıklar farklı iskelet ve kliplerle gelebilir.
        // Web models.json içindeki gövdeler ve savaş kimliklerindeki silahlar.
        internal (string yol,string silah) Insansi => Anahtar switch
        {
            "mob:black_guard" => ("modeller/KaraMuhafiz.glb","sword"),
            "mob:bugbear" => ("modeller/Goblin.glb","club"),
            "mob:dark_knight" => ("modeller/KaraMuhafiz.glb","sword"),
            "mob:dark_soldier" => ("modeller/KaraMuhafiz.glb","sword"),
            "mob:death_knight" => ("modeller/KaraMuhafiz.glb","sword"),
            "mob:doom_knight" => ("modeller/KaraMuhafiz.glb","scythe"),
            "mob:doom_soldier" => ("modeller/KaraMuhafiz.glb","sword"),
            "mob:dread_knight" => ("modeller/KaraMuhafiz.glb","axe"),
            "mob:erlik" => ("modeller/KaraMuhafiz.glb","scythe"),
            "mob:goblin" => ("modeller/Goblin.glb","dagger"),
            "mob:goblin_bouncer" => ("modeller/Goblin.glb","club"),
            "mob:goblin_juggler" => ("modeller/Goblin.glb","dagger"),
            "mob:goblin_necromancer" => ("modeller/Goblin.glb","dagger"),
            "mob:half_troll_captain" => ("modeller/Trol.glb","club"),
            "mob:half_troll_warrior" => ("modeller/Trol.glb","club"),
            "mob:hobgoblin" => ("modeller/Goblin.glb","axe"),
            "mob:kobold" => ("modeller/Goblin.glb","dagger"),
            "mob:shadow_knight" => ("modeller/KaraMuhafiz.glb","sword"),
            "mob:troll" => ("modeller/Trol.glb","club"),
            "mob:troll_berserker" => ("modeller/Trol.glb","club"),
            "mob:troll_captain" => ("modeller/Trol.glb","club"),
            "mob:troll_king" => ("modeller/Trol.glb","club"),
            "mob:troll_shaman" => ("modeller/Trol.glb","club"),
            "mob:troll_warrior" => ("modeller/Trol.glb","axe"),
            "mob:troll_witch_doctor" => ("modeller/Trol.glb","club"),
            _ => (null,null)
        };

        public string YaratikModeli => Anahtar switch
        {
            SinifGorselHaritasi.Anit => "modeller/SinirAniti.glb",
            SinifGorselHaritasi.OnekMob + "black_widow" => "modeller/Karadul.glb",
            SinifGorselHaritasi.OnekMob + "man_eating_tarantula" => "modeller/YamyamTarantula.glb",
            SinifGorselHaritasi.OnekMob + "tarantula" => "modeller/Tarantula.glb",
            SinifGorselHaritasi.OnekMob + "crimson_wing" => "modeller/AlKanat.glb",
            SinifGorselHaritasi.OnekMob + "falcon" => "modeller/Dogan.glb",
            SinifGorselHaritasi.OnekMob + "paralyzer" => "modeller/FelcEden.glb",
            SinifGorselHaritasi.OnekMob + "pincers_scorpion" => "modeller/KiskacliAkrep.glb",
            SinifGorselHaritasi.OnekMob + "scorpion" => "modeller/Akrep.glb",
            SinifGorselHaritasi.OnekMob + "stinger" => "modeller/CifteIgne.glb",
            SinifGorselHaritasi.OnekMob + "blood_worm" => "modeller/KanSolucani.glb",
            SinifGorselHaritasi.OnekMob + "cave_leech" => "modeller/MagaraSulugu.glb",
            SinifGorselHaritasi.OnekMob + "devsolucan" => "modeller/DevSolucan.glb",
            SinifGorselHaritasi.OnekMob + "earth_worm" => "modeller/ToprakSolucani.glb",
            SinifGorselHaritasi.OnekMob + "wood_leech" => "modeller/OrmanSulugu.glb",
            SinifGorselHaritasi.OnekMob + "worm" => "modeller/ZirhliSolucan.glb",
            SinifGorselHaritasi.OnekMob + "scavenger_bandicoot" => "modeller/LescilBandikut.glb",
            SinifGorselHaritasi.OnekMob + "cannibal_bandicoot" => "modeller/YamyamBandikut.glb",
            SinifGorselHaritasi.OnekMob + "burning_skeleton" => "modeller/YananIskelet.glb",
            SinifGorselHaritasi.OnekMob + "skeleton" => "modeller/Iskelet.glb",
            SinifGorselHaritasi.OnekMob + "skeleton_champion" => "modeller/IskeletErBasi.glb",
            SinifGorselHaritasi.OnekMob + "skeleton_knight" => "modeller/IskeletSovalye.glb",
            SinifGorselHaritasi.OnekMob + "skeleton_lord" => "modeller/IskeletBey.glb",
            SinifGorselHaritasi.OnekMob + "skeleton_warrior" => "modeller/IskeletSavasci.glb",
            SinifGorselHaritasi.OnekMob + "werewolf" => "modeller/Kurtadam.glb",
            SinifGorselHaritasi.OnekMob + "tepegoz" => "modeller/Tepegoz.glb",
            SinifGorselHaritasi.OnekMob + "karaduman" => "modeller/Karadun.glb",
            SinifGorselHaritasi.OnekMob + "snatcher" => "modeller/Kapkacci.glb",
            SinifGorselHaritasi.OnekMob + "rabbit" => "modeller/Tavsan.glb",
            SinifGorselHaritasi.OnekMob + "dark_stone" => "modeller/KaraTas.glb",
            SinifGorselHaritasi.OnekMob + "desert_golem" => "modeller/ColGolemi.glb",
            SinifGorselHaritasi.OnekMob + "flame_rock" => "modeller/AtesKayasi.glb",
            SinifGorselHaritasi.OnekMob + "giant_golem" => "modeller/DevGolem.glb",
            SinifGorselHaritasi.OnekMob + "giant_rock" => "modeller/DevKaya.glb",
            SinifGorselHaritasi.OnekMob + "stone_golem" => "modeller/TasGolem.glb",
            SinifGorselHaritasi.OnekMob + "volcanic_rock" => "modeller/VolkanKayasi.glb",
            SinifGorselHaritasi.OnekMob + "titan_sapling" => "modeller/TitanFilizi.glb",
            SinifGorselHaritasi.OnekMob + "tree_ghost" => "modeller/AgacHayaleti.glb",
            SinifGorselHaritasi.OnekMob + "tree_ghost_king" => "modeller/AgacBeyi.glb",
            SinifGorselHaritasi.OnekMob + "tree_ghost_variant" => "modeller/KulHayaleti.glb",
            SinifGorselHaritasi.OnekMob + "ash_knight" => "modeller/KulSovalyesi.glb",
            SinifGorselHaritasi.OnekMob + "undying" => "modeller/Olumsuz.glb",
            SinifGorselHaritasi.OnekMob + "lizardman" => "modeller/Kertenkele.glb",
            SinifGorselHaritasi.OnekMob + "lizardman_captain" => "modeller/KertenkeleBeyi.glb",
            SinifGorselHaritasi.OnekMob + "lizardman_warrior" => "modeller/KertenkeleEri.glb",
            SinifGorselHaritasi.OnekMob + "zombie" => "modeller/Zombi.glb",
            SinifGorselHaritasi.OnekMob + "decayed_zombie" => "modeller/Curumus.glb",
            SinifGorselHaritasi.OnekMob + "rotten_eyes" => "modeller/CurukGoz.glb",
            SinifGorselHaritasi.OnekMob + "mudman" => "modeller/CamurAdam.glb",
            SinifGorselHaritasi.OnekMob + "sand_man" => "modeller/KumAdam.glb",
            SinifGorselHaritasi.OnekMob + "machairodus" => "modeller/BuzDis.glb",
            SinifGorselHaritasi.OnekMob + "meganthereon" => "modeller/KocDis.glb",
            SinifGorselHaritasi.OnekMob + "saber_tooth" => "modeller/KilicDis.glb",
            SinifGorselHaritasi.OnekMob + "smilodon" => "modeller/KemikDis.glb",
            SinifGorselHaritasi.OnekMob + "wild_smilodon" => "modeller/YabanDis.glb",
            SinifGorselHaritasi.OnekMob + "lycan" => "modeller/Likan.glb",
            SinifGorselHaritasi.OnekMob + "loup_garou" => "modeller/BozkurtSaman.glb",
            SinifGorselHaritasi.OnekMob + "centaur" => "modeller/AtAdam.glb",
            SinifGorselHaritasi.OnekMob + "centaur_archer" => "modeller/AtOkcusu.glb",
            SinifGorselHaritasi.OnekMob + "centaur_captain" => "modeller/AtKomutani.glb",
            SinifGorselHaritasi.OnekMob + "centaur_ranger" => "modeller/AtIzci.glb",
            SinifGorselHaritasi.OnekMob + "centaur_sniper" => "modeller/AtNisancisi.glb",
            SinifGorselHaritasi.OnekMob + "minotaur" => "modeller/Minotor.glb",
            SinifGorselHaritasi.OnekMob + "leader_of_barbarian" => "modeller/BarbarOnderi.glb",
            SinifGorselHaritasi.OnekMob + "kristalbekci" => "modeller/KristalBekci.glb",
            SinifGorselHaritasi.OnekMob + "ape" => "modeller/Maymun.glb",
            SinifGorselHaritasi.OnekMob + "twin_ape" => "modeller/IkizMaymun.glb",
            SinifGorselHaritasi.OnekMob + "gargoyle" => "modeller/TasIblis.glb",
            SinifGorselHaritasi.OnekMob + "harpy" => "modeller/Harpi.glb",
            SinifGorselHaritasi.OnekMob + "harpy_queen" => "modeller/HarpiKralice.glb",
            SinifGorselHaritasi.OnekMob + "raven_harpy" => "modeller/KuzgunHarpi.glb",
            SinifGorselHaritasi.OnekMob + "red_dragon_hatchling" => "modeller/AlEjderYavru.glb",
            SinifGorselHaritasi.OnekMob + "mastodon" => "modeller/Mastodon.glb",
            SinifGorselHaritasi.OnekMob + "stegodon" => "modeller/Stegodon.glb",
            SinifGorselHaritasi.OnekMob + "glyptodont" => "modeller/Gurzkuyruk.glb",
            SinifGorselHaritasi.OnekMob + "manticore" => "modeller/Mantikor.glb",
            SinifGorselHaritasi.OnekMob + "blue_dragon" => "modeller/AyazEjderi.glb",
            SinifGorselHaritasi.OnekMob + "bone_dragon" => "modeller/KemikEjder.glb",
            SinifGorselHaritasi.OnekMob + "dark_dragon" => "modeller/KaraEjder.glb",
            SinifGorselHaritasi.OnekMob + "gold_dragon" => "modeller/AltinEjder.glb",
            SinifGorselHaritasi.OnekMob + "red_dragon" => "modeller/KizilEjder.glb",
            SinifGorselHaritasi.OnekMob + "dragon_knight" => "modeller/EjderSovalye.glb",
            SinifGorselHaritasi.OnekMob + "dragon_servant" => "modeller/EjderKul.glb",
            SinifGorselHaritasi.OnekMob + "lavyurek" => "modeller/LavYurek.glb",
            SinifGorselHaritasi.OnekMob + "dark_mare" => "modeller/GeceKisragi.glb",
            SinifGorselHaritasi.OnekMob + "death_mare" => "modeller/OlumKisragi.glb",
            SinifGorselHaritasi.OnekMob + "dread_mare" => "modeller/DehsetKisragi.glb",
            SinifGorselHaritasi.OnekMob + "nightmare" => "modeller/Kabus.glb",
            SinifGorselHaritasi.OnekMob + "shade_mare" => "modeller/Golgekisrak.glb",
            SinifGorselHaritasi.OnekMob + "bozdag" => "modeller/Bozdag.glb",
            SinifGorselHaritasi.OnekMob + "death_wizard" => "modeller/OlumBuyucusu.glb",
            SinifGorselHaritasi.OnekMob + "evil_wizard" => "modeller/KaraBuyucu.glb",
            SinifGorselHaritasi.OnekMob + "ghost_warrior" => "modeller/HayaletMuhafiz.glb",
            SinifGorselHaritasi.OnekMob + "lich" => "modeller/Lic.glb",
            SinifGorselHaritasi.OnekMob + "mage_ghost" => "modeller/GezginBuyucu.glb",
            SinifGorselHaritasi.OnekMob + "reaper" => "modeller/Ecel.glb",
            SinifGorselHaritasi.OnekMob + "revenge_knight" => "modeller/IntikamSovalyesi.glb",
            SinifGorselHaritasi.OnekMob + "shade_knight" => "modeller/GolgeSovalyesi.glb",
            SinifGorselHaritasi.OnekMob + "wandering_knight_ghost" => "modeller/GezginSovalye.glb",
            SinifGorselHaritasi.OnekMob + "ghost" => "modeller/Hayalet.glb",
            SinifGorselHaritasi.OnekMob + "lamentation" => "modeller/Agit.glb",
            SinifGorselHaritasi.OnekMob + "mana_predator" => "modeller/ManaAvcisi.glb",
            SinifGorselHaritasi.OnekMob + "mana_spectre" => "modeller/ManaRuhu.glb",
            SinifGorselHaritasi.OnekMob + "phantom" => "modeller/AkHayalet.glb",
            SinifGorselHaritasi.OnekMob + "red_ghost" => "modeller/AlHayalet.glb",
            SinifGorselHaritasi.OnekMob + "screamer" => "modeller/Ciglik.glb",
            SinifGorselHaritasi.OnekMob + "shadow_spectre" => "modeller/GolgeRuhu.glb",
            SinifGorselHaritasi.OnekMob + "specter" => "modeller/MorTayf.glb",
            SinifGorselHaritasi.OnekMob + "wandering_spectre" => "modeller/GezginTayf.glb",
            SinifGorselHaritasi.OnekMob + "wraith" => "modeller/Tayf.glb",
            SinifGorselHaritasi.OnekMob + "lamia" => "modeller/Lamia.glb",
            SinifGorselHaritasi.OnekMob + "snake_queen" => "modeller/YilanKralice.glb",
            SinifGorselHaritasi.OnekMob + "shadow" => "modeller/Golge.glb",
            SinifGorselHaritasi.OnekMob + "hornet" => "modeller/Esekarisi.glb",
            _ => Insansi.yol
        };

        public string HavuzAnahtari => (Sinif.Adres!=null ? Sinif.Anahtar : Iskelet ? "sürü|" + Anahtar : Donanim == null ? (Insansi.yol!=null ? Anahtar+"|" : "") + YaratikModeli + "|" + Insansi.silah : "yerel|" + Anahtar + "|" + Donanim.cins + "|" + ElDonanimi.Adres(Donanim,Tanim ? Tanim.ModelAdresi : null))
            + "|" + (Tanim != null ? Tanim.HavuzAnahtari : "-")
            + "|" + ColorUtility.ToHtmlStringRGB(Renk) + "|" + ColorUtility.ToHtmlStringRGB(IkincilRenk)
            + SavasZirhi.Anahtar(Zirh)
            + SavasGorunusu.Anahtar(Zirh?.gorunus)
            + "|" + Olcek.ToString("0.###", System.Globalization.CultureInfo.InvariantCulture);
    }
}
