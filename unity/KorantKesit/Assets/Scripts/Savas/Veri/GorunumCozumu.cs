using UnityEngine;

namespace Korant.Savas
{
    /// <summary>Bir birim şablonu için çözülmüş görünüm: tanım + (varsa) kayda özgü renk/ölçek.</summary>
    public readonly struct GorunumCozumu
    {
        public GorunumCozumu(string anahtar, KarakterTanimi tanim, Color renk, Color ikincilRenk, float olcek, Korant.Motor.DonanimPlani donanim = null)
        {
            Donanim = donanim;
            Anahtar = anahtar;
            Tanim = tanim;
            Renk = renk;
            IkincilRenk = ikincilRenk;
            Olcek = olcek;
        }

        /// <summary>Eşleşen harita anahtarı ("sinif:warrior:ocak", "mob:bandikut", "ozel:anit", "varsayilan:canavar" …).</summary>
        public Korant.Motor.DonanimPlani Donanim { get; }
        public string Anahtar { get; }
        public KarakterTanimi Tanim { get; }
        public Color Renk { get; }
        public Color IkincilRenk { get; }
        /// <summary>Tanım ölçeğiyle çarpılmış son ölçek.</summary>
        public float Olcek { get; }

        // Aynı tür tanımını paylaşan yaratıklar farklı iskelet ve kliplerle gelebilir.
        public string YaratikModeli => Anahtar switch
        {
            SinifGorselHaritasi.OnekMob + "black_widow" => "modeller/Karadul.glb",
            SinifGorselHaritasi.OnekMob + "man_eating_tarantula" => "modeller/YamyamTarantula.glb",
            SinifGorselHaritasi.OnekMob + "tarantula" => "modeller/Tarantula.glb",
            _ => null
        };

        public string HavuzAnahtari => (Donanim == null ? YaratikModeli : "yerel|" + Anahtar + "|" + Donanim.cins + "|" + ElDonanimi.Adres(Donanim,Tanim ? Tanim.ModelAdresi : null))
            + "|" + (Tanim != null ? Tanim.HavuzAnahtari : "-")
            + "|" + ColorUtility.ToHtmlStringRGB(Renk) + "|" + ColorUtility.ToHtmlStringRGB(IkincilRenk)
            + "|" + Olcek.ToString("0.###", System.Globalization.CultureInfo.InvariantCulture);
    }
}
