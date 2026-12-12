// unity/kabul/vitrin_duzeni.json çözücüsü: web vitrin sahnelerindeki öğelerin Unity birimi dikdörtgenleri
// (sol üst köşe orijinli, y aşağı). Vitrin kurulumu ve türetilmiş ölçüler bunu kullanır.
using System;
using System.Collections.Generic;

namespace Korant.Arayuz.Bilesenler
{
    public struct VitrinDikdortgeni
    {
        public double X, Y, G, Yuk;
    }

    public sealed class VitrinOgesi
    {
        public string Id, Etiket, Sinif, Metin;
        public VitrinDikdortgeni Css, Unity;
        public bool Gorunur = true;
        public double Opaklik = 1;

        /// <summary>"sekme@secili" → ("sekme", "secili"); "pencere.baslik" → ("pencere.baslik", "normal").</summary>
        public (string bilesen, string durum) BilesenDurum()
        {
            int i = Id.IndexOf('@');
            return i < 0 ? (Id, "normal") : (Id.Substring(0, i), Id.Substring(i + 1));
        }
    }

    public sealed class VitrinSahnesi
    {
        public string Ad, Boyut, Goruntu, Durum;
        public Taraf Taraf;
        public double TuvalG, TuvalYuk;
        public readonly List<VitrinOgesi> Ogeler = new List<VitrinOgesi>();
        public readonly List<string> Hatalar = new List<string>();

        public VitrinOgesi Oge(string id) => Ogeler.Find(o => o.Id == id);

        /// <summary>"880x406" → (880, 406) CSS px.</summary>
        public (int g, int yuk) PikselBoyutu()
        {
            var p = Boyut.Split('x');
            return (int.Parse(p[0], System.Globalization.CultureInfo.InvariantCulture), int.Parse(p[1], System.Globalization.CultureInfo.InvariantCulture));
        }
    }

    public sealed class VitrinDuzeni
    {
        public string Zemin;
        public readonly List<VitrinSahnesi> Sahneler = new List<VitrinSahnesi>();

        public VitrinSahnesi Bul(string ad, Taraf taraf, string boyut) =>
            Sahneler.Find(s => s.Ad == ad && s.Taraf == taraf && s.Boyut == boyut);

        public static VitrinDuzeni Coz(string metin)
        {
            var kok = JsonCozucu.Coz(metin) as Dictionary<string, object> ?? throw new FormatException("vitrin_duzeni kökü nesne değil");
            var d = new VitrinDuzeni { Zemin = JsonCozucu.Metin(kok, "zemin") ?? ZeminAciklamadan(JsonCozucu.Metin(kok, "_aciklama")) };
            var sahneler = JsonCozucu.Nesne(kok, "sahneler") ?? throw new FormatException("sahneler yok");
            foreach (var sa in sahneler)
            foreach (var ta in (sa.Value as Dictionary<string, object>) ?? new Dictionary<string, object>())
            {
                if (!Enum.TryParse(ta.Key, out Taraf taraf)) continue;
                foreach (var bo in (ta.Value as Dictionary<string, object>) ?? new Dictionary<string, object>())
                {
                    var s = new VitrinSahnesi
                    {
                        Ad = sa.Key, Taraf = taraf, Boyut = bo.Key,
                        Goruntu = JsonCozucu.Metin(bo.Value, "goruntu"),
                        Durum = JsonCozucu.Metin(bo.Value, "durum"),
                    };
                    var tuval = JsonCozucu.Dizi(bo.Value, "tuval_unity");
                    if (tuval != null && tuval.Count == 2)
                    {
                        s.TuvalG = (double)tuval[0];
                        s.TuvalYuk = (double)tuval[1];
                    }

                    foreach (var h in JsonCozucu.Dizi(bo.Value, "hatalar") ?? new List<object>())
                        if (h != null) s.Hatalar.Add(h.ToString());
                    foreach (var o in JsonCozucu.Dizi(bo.Value, "ogeler") ?? new List<object>())
                    {
                        s.Ogeler.Add(new VitrinOgesi
                        {
                            Id = JsonCozucu.Metin(o, "id"),
                            Etiket = JsonCozucu.Metin(o, "etiket"),
                            Sinif = JsonCozucu.Metin(o, "sinif"),
                            Metin = JsonCozucu.Metin(o, "metin"),
                            Css = Dikdortgen(JsonCozucu.Nesne(o, "css_px")),
                            Unity = Dikdortgen(JsonCozucu.Nesne(o, "unity")),
                            Gorunur = !(o is Dictionary<string, object> od && od.TryGetValue("gorunur", out var gv) && gv is bool gb && !gb),
                            Opaklik = JsonCozucu.Sayi(o, "opaklik", 1),
                        });
                    }

                    d.Sahneler.Add(s);
                }
            }

            return d;
        }

        /// <summary>Açıklamadaki "Zemin düz #120d09" ifadesinden renk (vitrin.html #stage arka planı).</summary>
        static string ZeminAciklamadan(string aciklama)
        {
            if (aciklama == null) return null;
            int i = aciklama.IndexOf("Zemin", StringComparison.Ordinal);
            if (i < 0) return null;
            int h = aciklama.IndexOf('#', i);
            if (h < 0 || h + 7 > aciklama.Length) return null;
            return aciklama.Substring(h, 7);
        }

        static VitrinDikdortgeni Dikdortgen(Dictionary<string, object> r) => new VitrinDikdortgeni
        {
            X = JsonCozucu.Sayi(r, "x", 0), Y = JsonCozucu.Sayi(r, "y", 0), G = JsonCozucu.Sayi(r, "g", 0), Yuk = JsonCozucu.Sayi(r, "yuk", 0),
        };
    }
}
