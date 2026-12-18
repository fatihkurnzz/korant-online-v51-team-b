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

        /// <summary>Havuz anahtarı: aynı tanım + aynı boya aynı örneği paylaşabilir.</summary>
        public string HavuzAnahtari => (Donanim == null ? "" : "yerel|" + Anahtar + "|") + (Tanim != null ? Tanim.HavuzAnahtari : "-") + "|" + ColorUtility.ToHtmlStringRGB(Renk) + "|" + Olcek.ToString("0.###", System.Globalization.CultureInfo.InvariantCulture);
    }
}
