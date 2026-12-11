// Model yapılandırması: TEK YER. Gerçek şövalye modeli geldiğinde .glb'yi StreamingAssets/modeller/ içine koyup
// aşağıdaki Model yolunu / klip adlarını / boy / yön düzeltmesini değiştirmek yeterli.
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Sahne
{
    public sealed class Gorunum
    {
        /// <summary>StreamingAssets'e göre .glb yolu.</summary>
        public string Model = ModelAyarlari.VarsayilanModel;
        /// <summary>Ana malzeme rengi (taban rengiyle karıştırılır).</summary>
        public Color Renk = Color.white;
        /// <summary>Renk karışım oranı (0: modelin kendi rengi, 1: tamamen Renk).</summary>
        public float RenkOrani = 0.8f;
        /// <summary>Ayakta boy (metre). Model sınırlarından ölçeklenir.</summary>
        public float Boy = 1.8f;
        /// <summary>Modelin ileri yönünü +Z'ye çeviren ek Y açısı (derece).</summary>
        public float YonDuzeltme = 0f;
        public KlipAdlari Klipler = KlipAdlari.Xbot;
    }

    /// <summary>Legacy Animation klip adları. null/boş = klip yok, prosedürel hareket kullanılır.</summary>
    public sealed class KlipAdlari
    {
        public string Bekle, Kos, Yuru, Onay, Ret, Uzgun, Saldiri, Olum, Buyu;

        public static readonly KlipAdlari Xbot = new KlipAdlari
        {
            Bekle = "idle", Kos = "run", Yuru = "walk", Onay = "agree", Ret = "headShake", Uzgun = "sad_pose",
            Saldiri = null, Olum = null, Buyu = null,
        };
    }

    public static class ModelAyarlari
    {
        public const string VarsayilanModel = "modeller/Xbot.glb";

        // Kahraman sınıfları: çelik/mavi tonları.
        static readonly Dictionary<string, Gorunum> Siniflar = new Dictionary<string, Gorunum>
        {
            { "warrior", new Gorunum { Renk = new Color(0.62f, 0.68f, 0.78f), Boy = 1.85f } }, // çelik
            { "mage",    new Gorunum { Renk = new Color(0.22f, 0.36f, 0.85f), Boy = 1.78f } }, // koyu mavi
            { "priest",  new Gorunum { Renk = new Color(0.80f, 0.86f, 0.98f), Boy = 1.80f } }, // açık çelik/beyaz
            { "rogue",   new Gorunum { Renk = new Color(0.30f, 0.42f, 0.55f), Boy = 1.76f } }, // koyu çelik
            { "archer",  new Gorunum { Renk = new Color(0.35f, 0.58f, 0.75f), Boy = 1.78f } },
        };

        static readonly Gorunum KahramanVarsayilan = new Gorunum { Renk = new Color(0.55f, 0.62f, 0.75f) };

        // Canavar türleri (mob anahtarı): koyu kırmızı/kahve, biraz daha iri.
        static readonly Dictionary<string, Gorunum> Canavarlar = new Dictionary<string, Gorunum>
        {
            { "centaur",        new Gorunum { Renk = new Color(0.45f, 0.22f, 0.12f), Boy = 2.05f } },
            { "centaur_ranger", new Gorunum { Renk = new Color(0.55f, 0.30f, 0.15f), Boy = 2.10f } },
            { "centaur_archer", new Gorunum { Renk = new Color(0.50f, 0.16f, 0.12f), Boy = 2.00f } },
            { "centaur_sniper", new Gorunum { Renk = new Color(0.38f, 0.12f, 0.10f), Boy = 2.05f } },
        };

        static readonly Gorunum CanavarVarsayilan = new Gorunum { Renk = new Color(0.48f, 0.14f, 0.12f), Boy = 2.05f };

        public static Gorunum Bul(BirimBilgi b)
        {
            Gorunum g;
            if (b == null) return KahramanVarsayilan;
            if (!b.Canavar)
                g = b.Sinif != null && Siniflar.TryGetValue(b.Sinif, out g) ? g : KahramanVarsayilan;
            else
            {
                g = b.Sinif != null && Canavarlar.TryGetValue(b.Sinif, out g) ? g : CanavarVarsayilan;
                if (b.Boss)
                    g = new Gorunum { Model = g.Model, Renk = g.Renk * 0.8f, RenkOrani = g.RenkOrani, Boy = g.Boy * 1.3f, YonDuzeltme = g.YonDuzeltme, Klipler = g.Klipler };
            }
            return g;
        }

        /// <summary>Yüklenmesi gereken tüm model dosyaları (yükleme ekranı için).</summary>
        public static IEnumerable<string> TumModeller(IEnumerable<BirimBilgi> birimler)
        {
            var set = new HashSet<string>();
            foreach (var b in birimler) set.Add(Bul(b).Model);
            if (set.Count == 0) set.Add(VarsayilanModel);
            return set;
        }
    }
}
