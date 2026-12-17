// Savaş HUD'unun üç ölçek kuralı (unity/tools/SAVAS_JETONLARI.md "Ölçekleme", savas_jetonlari.json genel.olcekleme):
//   G rejimi    : --g = k × min(yük/Y, gen/X) (k, X, Y jeton kural metninden). Öğe 880×406 ölçümünden maket
//                 pikseline çevrilir (ölçüm / g880) ve başka ekranda × g ile yerleşir (boyut + çapaya uzaklık).
//   Sabit px    : CSS px sabit (baş üstü, sayılar, kart yazıları, beceri/kontrol düğmeleri).
//   Dar basamak : görünüm genişliği < eşik (jeton: 760) iken ayrı düzen; değerleri 667×375 ölçümünden
//                 (savas_duzeni.json) alınır. Bir öğenin dar düzeni olup olmadığı veriden bulunur: geniş düzenin
//                 667×375 öngörüsü ölçümden DarFarkEsigi'nden çok saparsa öğe dar düzen alır.
// Bütün hesaplar CSS px'tedir (sol üst köken). Unity tuvaline çeviri: birim/px = TuvalYuksekligi / yük
// (Match=1); G öğelerinin yerel ölçeği GDuzeltme, sabit öğelerinki SabitDuzeltme (880×406'da ikisi de 1).
// Sayısal değerler kodda değil: HudDuzenVerisi.Oku jetonlardan ve savas_duzeni.json'dan okur.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text.RegularExpressions;
using Korant.Arayuz.Bilesenler;

namespace Korant.Savas.Arayuz
{
    public enum YatayCapa { Sol, Orta, Sag, TamEkran }

    public enum DikeyCapa { Ust, Orta, Alt, TamEkran }

    public enum OlcekRejimi { G, Sabit }

    /// <summary>CSS px dikdörtgen, sol üst köken.</summary>
    [Serializable]
    public struct Dikdortgen
    {
        public float x, y, g, yuk;

        public Dikdortgen(float x, float y, float g, float yuk)
        {
            this.x = x;
            this.y = y;
            this.g = g;
            this.yuk = yuk;
        }

        public float OrtaX => x + g * 0.5f;
        public float OrtaY => y + yuk * 0.5f;
        public float Sag => x + g;
        public float Alt => y + yuk;

        public override string ToString() => string.Format(CultureInfo.InvariantCulture, "[{0:0.0}, {1:0.0}, {2:0.0}, {3:0.0}]", x, y, g, yuk);
    }

    [Serializable]
    public sealed class OgeDuzeni
    {
        public string id;
        public YatayCapa yatay;
        public DikeyCapa dikey;
        public OlcekRejimi rejim;
        /// <summary>Geniş ekran ölçümü (referans görünüm, 880×406).</summary>
        public Dikdortgen genis;
        public bool darFarkli;
        /// <summary>Dar basamak ölçümü (dar referans görünüm, 667×375); darFarkli değilse kullanılmaz.</summary>
        public Dikdortgen dar;
        /// <summary>&gt;0 ise genişlik = min(enCok, ekranGen − kenarPayi) (CSS min(...px, 100vw − ...px)).</summary>
        public float enCokGenislik, kenarPayi, darKenarPayi;
    }

    /// <summary>Beceri sırası: yuva boyu, aralık, çubuk dolgusu (CSS px).</summary>
    [Serializable]
    public sealed class BeceriSirasiDuzeni
    {
        public float yuva, ikon, aralik, dolguX, dolguY;
    }

    [Serializable]
    public sealed class HudDuzenVerisi
    {
        public const float DarFarkEsigi = 0.6f;

        public float referansGen, referansYuk, darReferansGen, darReferansYuk;
        public float gKatsayi, gYukseklik, gGenislik;
        public float darEsik;
        /// <summary>Seçili beceri düğmesinin yatay ötelemesi (px, beceri@secili.dugme transform).</summary>
        public float seciliOteleme;
        public BeceriSirasiDuzeni beceriGenis = new BeceriSirasiDuzeni(), beceriDar = new BeceriSirasiDuzeni();
        public List<OgeDuzeni> ogeler = new List<OgeDuzeni>();
        public List<string> uyarilar = new List<string>();

        public OgeDuzeni Bul(string id)
        {
            for (int i = 0; i < ogeler.Count; i++)
                if (ogeler[i].id == id) return ogeler[i];
            return null;
        }

        // ------------------------------------------------------------------ yapısal çapa tablosu
        // Çapa/rejim web CSS'inden (b3-g2.css, v31-savas-hud.css, p24-ekranlar.css): sayı değil, hangi kenara bağlı
        // olduğu. Ölçüler savas_duzeni.json'dan gelir.
        static readonly (string id, YatayCapa x, DikeyCapa y, OlcekRejimi r)[] Capalar =
        {
            ("vinyet", YatayCapa.TamEkran, DikeyCapa.TamEkran, OlcekRejimi.Sabit),
            ("oyuncu_karti", YatayCapa.Sol, DikeyCapa.Ust, OlcekRejimi.G),
            ("hedef_karti", YatayCapa.Sag, DikeyCapa.Ust, OlcekRejimi.G),
            ("dalga", YatayCapa.Orta, DikeyCapa.Ust, OlcekRejimi.Sabit),
            ("kontrol.sol", YatayCapa.Orta, DikeyCapa.Ust, OlcekRejimi.Sabit),
            ("cikis", YatayCapa.Orta, DikeyCapa.Ust, OlcekRejimi.Sabit),
            ("kontrol.sag", YatayCapa.Sag, DikeyCapa.Alt, OlcekRejimi.Sabit),
            ("hiz", YatayCapa.Sag, DikeyCapa.Alt, OlcekRejimi.Sabit),
            ("oto_iksir", YatayCapa.Sag, DikeyCapa.Alt, OlcekRejimi.Sabit),
            ("otomatik", YatayCapa.Sag, DikeyCapa.Alt, OlcekRejimi.Sabit),
            ("bilgi_satiri", YatayCapa.Orta, DikeyCapa.Alt, OlcekRejimi.Sabit),
            ("beceri_cubugu", YatayCapa.Orta, DikeyCapa.Alt, OlcekRejimi.Sabit),
            ("beceri_cubugu.sira", YatayCapa.Orta, DikeyCapa.Alt, OlcekRejimi.Sabit),
            ("sonuc.kutu", YatayCapa.Orta, DikeyCapa.Orta, OlcekRejimi.Sabit),
            ("sonuc.karartma", YatayCapa.TamEkran, DikeyCapa.TamEkran, OlcekRejimi.Sabit),
        };

        /// <summary>Bu öğelerin genişliği içerikten gelir (max-content); düzen yalnız çapa ve sınırı verir.</summary>
        public static bool IcerikGenisligi(string id) => id == "bilgi_satiri" || id == "dalga";

        /// <summary>Yüksekliği içerikten gelir (sonuç kutusu).</summary>
        public static bool IcerikYuksekligi(string id) => id == "sonuc.kutu";

        public static IEnumerable<string> CapaliOgeler()
        {
            foreach (var c in Capalar) yield return c.id;
        }

        // ------------------------------------------------------------------ okuma

        /// <summary>jeton: savas_jetonlari.json; duzen: kabul/savas/savas_duzeni.json.</summary>
        public static HudDuzenVerisi Oku(string jetonMetni, string duzenMetni)
        {
            var v = new HudDuzenVerisi();
            var jeton = JsonCozucu.Coz(jetonMetni) as Dictionary<string, object> ?? throw new FormatException("jeton kökü nesne değil");
            var duzen = JsonCozucu.Coz(duzenMetni) as Dictionary<string, object> ?? throw new FormatException("düzen kökü nesne değil");
            var olcek = JsonCozucu.Nesne(JsonCozucu.Nesne(jeton, "genel"), "olcekleme") ?? throw new FormatException("genel.olcekleme yok");

            // --g = 1,25 × min(yükseklik/1080, genişlik/2340)
            var gKural = JsonCozucu.Metin(JsonCozucu.Nesne(olcek, "g_olcekli"), "kural") ?? "";
            var m = Regex.Match(gKural, @"=\s*([\d.,]+)\s*×\s*min\(\s*y[^/]*/\s*(\d+)\s*,\s*g[^/]*/\s*(\d+)\s*\)");
            if (!m.Success) throw new FormatException("g kuralı çözülemedi: " + gKural);
            v.gKatsayi = Sayi(m.Groups[1].Value);
            v.gYukseklik = Sayi(m.Groups[2].Value);
            v.gGenislik = Sayi(m.Groups[3].Value);

            var darKural = JsonCozucu.Metin(JsonCozucu.Nesne(olcek, "dar_ekran_basamagi"), "kural") ?? "";
            m = Regex.Match(darKural, @"<\s*(\d+)\s*px");
            if (!m.Success) throw new FormatException("dar basamak eşiği çözülemedi: " + darKural);
            v.darEsik = Sayi(m.Groups[1].Value);

            var sira = JsonCozucu.Nesne(JsonCozucu.Nesne(duzen, "anlar"), "sira") ?? throw new FormatException("anlar.sira yok");
            var halk = JsonCozucu.Nesne(sira, "Elentha") ?? throw new FormatException("anlar.sira.Elentha yok");
            string genisAd = null, darAd = null;
            foreach (var kv in halk)
            {
                if (!Boyut(kv.Key, out var w, out var h)) continue;
                if (w >= v.darEsik && (genisAd == null || w > v.referansGen))
                {
                    genisAd = kv.Key;
                    v.referansGen = w;
                    v.referansYuk = h;
                }
                else if (w < v.darEsik && darAd == null)
                {
                    darAd = kv.Key;
                    v.darReferansGen = w;
                    v.darReferansYuk = h;
                }
            }

            if (genisAd == null || darAd == null) throw new FormatException("savas_duzeni: geniş ve dar ölçüm bulunamadı");
            var genis = Rects(JsonCozucu.Nesne(halk, genisAd));
            var dar = Rects(JsonCozucu.Nesne(halk, darAd));

            foreach (var (id, x, y, r) in Capalar)
            {
                Dikdortgen gr, dr;
                if (genis.TryGetValue(id, out var gx)) gr = gx.r;
                else if (!IlkOlcum(duzen, id, genisAd, out gr)) continue; // sıra anında görünmeyen öğe (sonuç paneli): ilk bulunduğu an

                var o = new OgeDuzeni { id = id, yatay = x, dikey = y, rejim = r, genis = gr };
                if (dar.TryGetValue(id, out var dx)) dr = dx.r;
                else if (!IlkOlcum(duzen, id, darAd, out dr))
                {
                    v.ogeler.Add(o);
                    continue;
                }

                v.ogeler.Add(o);
                // kenar payı kuralları (bildirimden): bilgi_satiri max-width min(520px, -240px + 100vw); sonuc.kutu min(748px, calc(100vw - 28px))
                if (id == "bilgi_satiri") GenislikSiniri(jeton, "bilgi_satiri", "satir", o);
                if (id == "sonuc.kutu") GenislikSiniri(jeton, "sonuc", "kutu", o);

                var ongoru = v.Hesapla(o, v.darReferansGen, v.darReferansYuk, darZorla: false);
                // içerik boyutlu kenarda konum yerine orta nokta karşılaştırılır (genişlik/yükseklik metinden gelir)
                bool fark = IcerikGenisligi(id)
                    ? Math.Abs(ongoru.OrtaX - dr.OrtaX) > DarFarkEsigi
                    : Math.Abs(ongoru.x - dr.x) > DarFarkEsigi || Math.Abs(ongoru.g - dr.g) > DarFarkEsigi;
                fark |= IcerikYuksekligi(id)
                    ? Math.Abs(ongoru.OrtaY - dr.OrtaY) > DarFarkEsigi
                    : Math.Abs(ongoru.y - dr.y) > DarFarkEsigi || Math.Abs(ongoru.yuk - dr.yuk) > DarFarkEsigi;
                if (IcerikGenisligi(id) && o.enCokGenislik > 0) fark |= dr.g - ongoru.g > DarFarkEsigi; // ölçülen içerik genişlik sınırını aşıyor
                if (fark)
                {
                    o.darFarkli = true;
                    o.dar = dr;
                    if (o.enCokGenislik > 0 && IcerikGenisligi(id)) o.darKenarPayi = v.darReferansGen - dr.g;
                }
            }

            // beceri sırası: yuva / aralık / dolgu iki profilde, seçili öteleme geniş profilde
            v.beceriGenis = BeceriSirasi(genis, v, out var otelemeG);
            v.beceriDar = BeceriSirasi(dar, v, out _);
            v.seciliOteleme = otelemeG;
            return v;
        }

        static BeceriSirasiDuzeni BeceriSirasi(Dictionary<string, (Dikdortgen r, string sinif)> d, HudDuzenVerisi v, out float seciliOteleme)
        {
            seciliOteleme = 0;
            var s = new BeceriSirasiDuzeni();
            if (!d.TryGetValue("beceri_cubugu", out var kap) || !d.TryGetValue("beceri_cubugu.sira", out var sira) ||
                !d.TryGetValue("beceri.0", out var b0) || !d.TryGetValue("beceri.2", out var b2) || !d.TryGetValue("beceri.3", out var b3))
            {
                v.uyarilar.Add("beceri sırası ölçümü eksik");
                return s;
            }

            s.yuva = b0.r.g;
            s.aralik = b3.r.x - b2.r.x - s.yuva;
            s.dolguX = sira.r.x - kap.r.x;
            s.dolguY = sira.r.y - kap.r.y;
            if (d.TryGetValue("beceri.ikon.0", out var ik)) s.ikon = ik.r.g;
            for (int i = 0; i < 5; i++)
                if (d.TryGetValue("beceri." + i, out var bi) && (" " + bi.sinif + " ").Contains(" sel "))
                    seciliOteleme = bi.r.x - (sira.r.x + i * (s.yuva + s.aralik));
            return s;
        }

        static void GenislikSiniri(Dictionary<string, object> jeton, string bilesen, string parca, OgeDuzeni o)
        {
            var b = JsonCozucu.Nesne(JsonCozucu.Nesne(jeton, "bilesenler"), bilesen);
            foreach (var d in JsonCozucu.Nesne(b, "durumlar") ?? new Dictionary<string, object>())
            {
                var p = JsonCozucu.Nesne(JsonCozucu.Nesne(d.Value, "parcalar"), parca);
                foreach (var grup in new[] { "ortak", "Elentha" })
                foreach (var ozellik in new[] { "max-width", "width" })
                {
                    var bildirim = JsonCozucu.Metin(JsonCozucu.Nesne(JsonCozucu.Nesne(p, grup), ozellik), "bildirim");
                    if (bildirim == null) continue;
                    var m = Regex.Match(bildirim, @"min\(\s*(\d+(?:\.\d+)?)px\s*,\s*(?:calc\()?\s*(?:var\(--lw,\s*)?(?:-?(\d+(?:\.\d+)?)px\s*\+\s*100vw|100vw\)?\s*-\s*(\d+(?:\.\d+)?)px)");
                    if (!m.Success) continue;
                    o.enCokGenislik = Sayi(m.Groups[1].Value);
                    o.kenarPayi = Sayi(m.Groups[2].Success ? m.Groups[2].Value : m.Groups[3].Value);
                    o.darKenarPayi = o.kenarPayi;
                    return;
                }
            }
        }

        static bool IlkOlcum(Dictionary<string, object> duzen, string id, string boyut, out Dikdortgen r)
        {
            r = default;
            foreach (var an in JsonCozucu.Nesne(duzen, "anlar"))
            {
                var d = Rects(JsonCozucu.Nesne(JsonCozucu.Nesne(an.Value, "Elentha"), boyut));
                if (d.TryGetValue(id, out var x))
                {
                    r = x.r;
                    return true;
                }
            }

            return false;
        }

        /// <summary>Bir an/halk/boyut ölçümündeki görünür öğeler: id → (css_px, sınıf).</summary>
        public static Dictionary<string, (Dikdortgen r, string sinif)> Rects(Dictionary<string, object> olcum)
        {
            var d = new Dictionary<string, (Dikdortgen, string)>(StringComparer.Ordinal);
            if (olcum == null) return d;
            foreach (var o in JsonCozucu.Dizi(olcum, "ogeler") ?? new List<object>())
            {
                if (!(o is Dictionary<string, object> oge)) continue;
                if (JsonCozucu.Var(oge, "gorunur") && oge["gorunur"] is bool gor && !gor) continue;
                var id = JsonCozucu.Metin(oge, "id");
                var c = JsonCozucu.Nesne(oge, "css_px");
                if (id == null || c == null || d.ContainsKey(id)) continue;
                d[id] = (new Dikdortgen((float)JsonCozucu.Sayi(c, "x", 0), (float)JsonCozucu.Sayi(c, "y", 0),
                    (float)JsonCozucu.Sayi(c, "g", 0), (float)JsonCozucu.Sayi(c, "yuk", 0)), JsonCozucu.Metin(oge, "sinif") ?? "");
            }

            return d;
        }

        public static bool Boyut(string ad, out float gen, out float yuk)
        {
            gen = yuk = 0;
            var m = Regex.Match(ad ?? "", @"^(\d+)x(\d+)$");
            if (!m.Success) return false;
            gen = Sayi(m.Groups[1].Value);
            yuk = Sayi(m.Groups[2].Value);
            return true;
        }

        static float Sayi(string s) => float.Parse(s.Replace(',', '.'), NumberStyles.Float, CultureInfo.InvariantCulture);

        // ------------------------------------------------------------------ hesap

        /// <summary>--g (CSS px / maket px).</summary>
        public float G(float gen, float yuk) => gKatsayi * Math.Min(yuk / gYukseklik, gen / gGenislik);

        public bool Dar(float gen) => gen < darEsik;

        /// <summary>G öğeleri için tuval ölçek düzeltmesi (Match=1 üstüne): min(1, (gen/yük)/(X/Y)) — referans tam sınırdaysa.</summary>
        public float GDuzeltme(float gen, float yuk) => G(gen, yuk) / G(referansGen, referansYuk) * (referansYuk / yuk);

        /// <summary>Sabit px öğeleri için tuval ölçek düzeltmesi: referansYük / yük (Match=1 yüksekliğe göre ölçekler, web ölçeklemez).</summary>
        public float SabitDuzeltme(float yuk) => referansYuk / yuk;

        /// <summary>Öğenin bu görünümdeki CSS px dikdörtgeni (içerik genişliğinde ölçülen genişlik üst sınır olarak kalır).</summary>
        public Dikdortgen Hesapla(OgeDuzeni o, float gen, float yuk, bool darZorla = true)
        {
            if (o.yatay == YatayCapa.TamEkran) return new Dikdortgen(0, 0, gen, yuk);
            bool dar = darZorla && o.darFarkli && Dar(gen);
            var r = dar ? o.dar : o.genis;
            float rg = dar ? darReferansGen : referansGen, ry = dar ? darReferansYuk : referansYuk;
            float s = o.rejim == OlcekRejimi.G ? G(gen, yuk) / G(rg, ry) : 1f;
            float w = r.g * s, h = r.yuk * s;
            if (o.enCokGenislik > 0)
            {
                float pay = dar ? o.darKenarPayi : o.kenarPayi;
                float sinir = Math.Min(o.enCokGenislik, gen - pay);
                w = IcerikGenisligi(o.id) ? Math.Min(w, sinir) : sinir;
            }

            float x = o.yatay switch
            {
                YatayCapa.Sol => r.x * s,
                YatayCapa.Sag => gen - (rg - r.Sag) * s - w,
                _ => gen * 0.5f + (r.OrtaX - rg * 0.5f) * s - w * 0.5f,
            };
            float y = o.dikey switch
            {
                DikeyCapa.Ust => r.y * s,
                DikeyCapa.Alt => yuk - (ry - r.Alt) * s - h,
                _ => yuk * 0.5f + (r.OrtaY - ry * 0.5f) * s - h * 0.5f,
            };
            return new Dikdortgen(x, y, w, h);
        }

        // Altı beceri ve iki iksir daima aynı sütundadır. Dokunma alanı değişmez.
        public static float SabitYuvaX(int i, float dolgu, float kenar, float aralik)
            => dolgu + i * (kenar + Math.Min(2f, aralik));

        public BeceriSirasiDuzeni BeceriSirasi(float gen) => Dar(gen) ? beceriDar : beceriGenis;

        /// <summary>i. beceri/iksir yuvası (0 = temel, 1-5 etkin beceriler, 6-7 iksirler) CSS px.</summary>
        public Dikdortgen Yuva(int i, float gen, float yuk, bool secili)
        {
            var kap = Hesapla(Bul("beceri_cubugu"), gen, yuk);
            var s = BeceriSirasi(gen);
            float x = kap.x + s.dolguX + i * (s.yuva + s.aralik) + (secili ? seciliOteleme : 0);
            return new Dikdortgen(x, kap.y + s.dolguY, s.yuva, s.yuva);
        }
    }
}
