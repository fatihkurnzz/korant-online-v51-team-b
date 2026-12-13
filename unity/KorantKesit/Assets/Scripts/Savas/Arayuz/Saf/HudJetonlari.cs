// savas_jetonlari.json → HUD'un zaman/eğri/kalıp verisi (görsel stiller ayrıca TemaCikarici ile TemaVarligi'na gider).
// Düzyazı alanlardaki sayılar (ör. "y = max(baş.y − 70·k + satır·21, …)") düzenli ifadeyle okunur; okunamazsa
// FormatException (sessiz varsayılan yok). Editörde SavasHudAyarlari varlığına yazılır; çalışma anında JSON okunmaz.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text.RegularExpressions;
using Korant.Arayuz.Bilesenler;

namespace Korant.Savas.Arayuz
{
    [Serializable]
    public sealed class HudZamanlari
    {
        public float acilisSn, duyuruSn, bitisSn, sonucGecikmeSn, bossCikisSn, bossSilinmeSn, ustaVinyetSn, parlamaSn, otoIpucuSn;
        /// <summary>Baş üstü göstergesinin ekran kenarına en az uzaklığı (px) ve çakışma boşluğu (px).</summary>
        public float basUstuKenar, basUstuBosluk;
        /// <summary>low sınıfı: can oranı bunun altında (0,3).</summary>
        public float dusukCanOrani;
    }

    [Serializable]
    public sealed class KalipKaydi
    {
        public string anahtar; // bilesen@durum.parca
        public MetinKalibi kalip;
    }

    [Serializable]
    public sealed class BilesenKapsami
    {
        public string ad;
        public string temelDurum;
        public List<string> durumlar = new List<string>();
        public List<string> parcalar = new List<string>();
    }

    [Serializable]
    public sealed class HudJetonVerisi
    {
        public UcanSayiAyari ucanSayi = new UcanSayiAyari();
        public HudZamanlari zaman = new HudZamanlari();
        public List<KareAnimasyonu> kareler = new List<KareAnimasyonu>();
        public List<ParcaAnimasyonu> animasyonlar = new List<ParcaAnimasyonu>();
        public List<KalipKaydi> kaliplar = new List<KalipKaydi>();
        public List<BilesenKapsami> bilesenler = new List<BilesenKapsami>();
        public List<string> uyarilar = new List<string>();

        public KareAnimasyonu Kare(string ad)
        {
            for (int i = 0; i < kareler.Count; i++)
                if (kareler[i].ad == ad) return kareler[i];
            return null;
        }

        /// <summary>bilesen@durum.parca'daki animasyon (durumda yoksa null).</summary>
        public ParcaAnimasyonu Animasyon(string anahtar, string ad = null)
        {
            for (int i = 0; i < animasyonlar.Count; i++)
                if (animasyonlar[i].anahtar == anahtar && (ad == null || animasyonlar[i].ad == ad)) return animasyonlar[i];
            return null;
        }

        /// <summary>Adı verilen animasyonun ilk kullanımı.</summary>
        public ParcaAnimasyonu AnimasyonAdi(string ad)
        {
            for (int i = 0; i < animasyonlar.Count; i++)
                if (animasyonlar[i].ad == ad) return animasyonlar[i];
            return null;
        }

        public MetinKalibi Kalip(string anahtar)
        {
            for (int i = 0; i < kaliplar.Count; i++)
                if (kaliplar[i].anahtar == anahtar) return kaliplar[i].kalip;
            return null;
        }

        public MetinKalibi Kalip(string bilesen, string durum, string parca) =>
            Kalip(GorselDurumAdlari.Anahtar(bilesen, durum, parca)) ?? Kalip(GorselDurumAdlari.Anahtar(bilesen, "normal", parca));

        public BilesenKapsami Bilesen(string ad)
        {
            for (int i = 0; i < bilesenler.Count; i++)
                if (bilesenler[i].ad == ad) return bilesenler[i];
            return null;
        }
    }

    public static class HudJetonlari
    {
        const string Eksi = "[−-]";
        const string Ondalik = @"(\d+(?:[.,]\d+)?)";

        public static HudJetonVerisi Oku(string jetonMetni)
        {
            var kok = JsonCozucu.Coz(jetonMetni) as Dictionary<string, object> ?? throw new FormatException("jeton kökü nesne değil");
            var v = new HudJetonVerisi();
            var anim = JsonCozucu.Nesne(JsonCozucu.Nesne(kok, "genel"), "animasyonlar_js") ?? throw new FormatException("genel.animasyonlar_js yok");
            UcanSayi(JsonCozucu.Nesne(anim, "ucan_sayi"), v.ucanSayi);
            Zamanlar(anim, v.zaman);
            foreach (var k in JsonCozucu.Nesne(kok, "keyframes") ?? new Dictionary<string, object>())
            {
                var kareler = new List<(string, string)>();
                foreach (var kare in JsonCozucu.Dizi(k.Value, "kareler") ?? new List<object>())
                    kareler.Add((JsonCozucu.Metin(kare, "an") ?? "0%", JsonCozucu.Metin(kare, "stil") ?? ""));
                v.kareler.Add(KareAnimasyonu.Coz(k.Key, kareler));
            }

            foreach (var b in JsonCozucu.Nesne(kok, "bilesenler") ?? throw new FormatException("bilesenler yok"))
            {
                var kapsam = new BilesenKapsami { ad = b.Key, temelDurum = JsonCozucu.Metin(b.Value, "temel_durum") };
                v.bilesenler.Add(kapsam);
                foreach (var d in JsonCozucu.Nesne(b.Value, "durumlar") ?? new Dictionary<string, object>())
                {
                    kapsam.durumlar.Add(d.Key);
                    if (kapsam.temelDurum == null) kapsam.temelDurum = d.Key;
                    foreach (var p in JsonCozucu.Nesne(d.Value, "parcalar") ?? new Dictionary<string, object>())
                    {
                        if (!(p.Value is Dictionary<string, object> pj)) continue;
                        if (!kapsam.parcalar.Contains(p.Key)) kapsam.parcalar.Add(p.Key);
                        var anahtar = GorselDurumAdlari.Anahtar(b.Key, d.Key, p.Key);
                        Animasyonlar(anahtar, pj, v);
                        var ornek = Ornek(pj);
                        if (ornek != null)
                            v.kaliplar.Add(new KalipKaydi { anahtar = anahtar, kalip = MetinKalibi.OrnektenTuret(ornek) });
                    }
                }
            }

            foreach (var a in v.animasyonlar)
                if (v.Kare(a.ad) == null) v.uyarilar.Add(a.anahtar + ": keyframes yok: " + a.ad);
            return v;
        }

        static string Ornek(Dictionary<string, object> parca)
        {
            if (!parca.TryGetValue("metin", out var m) || m == null) return null;
            if (m is string s) return s;
            return JsonCozucu.Metin(m, "Elentha") ?? JsonCozucu.Metin(m, "Kragmir");
        }

        static void Animasyonlar(string anahtar, Dictionary<string, object> parca, HudJetonVerisi v)
        {
            foreach (var grup in new[] { "ortak", "Elentha" })
            {
                var g = JsonCozucu.Nesne(parca, grup);
                var adlar = Css(g, "animation-name");
                if (adlar == null || adlar == "none") continue;
                var ad = adlar.Split(',');
                var sure = Liste(Css(g, "animation-duration"));
                var zaman = Css(g, "animation-timing-function");
                var zamanlar = zaman == null ? new List<string>() : Css2Liste(zaman);
                var sayim = Liste(Css(g, "animation-iteration-count"));
                var gecikme = Liste(Css(g, "animation-delay"));
                for (int i = 0; i < ad.Length; i++)
                {
                    var a = ad[i].Trim();
                    if (a == "none" || v.Animasyon(anahtar, a) != null) continue;
                    var s = Sec(sayim, i, "1");
                    v.animasyonlar.Add(new ParcaAnimasyonu
                    {
                        anahtar = anahtar,
                        ad = a,
                        sure = Saniye(Sec(sure, i, "0s")),
                        gecikme = Saniye(Sec(gecikme, i, "0s")),
                        sonsuz = s == "infinite",
                        sayim = s == "infinite" ? 1f : Sayi(s),
                        zamanlama = Zamanlama.Coz(Sec(zamanlar, i, "ease")),
                    });
                }

                return;
            }
        }

        static string Css(Dictionary<string, object> grup, string ozellik)
        {
            var o = JsonCozucu.Nesne(grup, ozellik);
            return o == null ? null : JsonCozucu.Metin(o, "css");
        }

        static List<string> Liste(string s)
        {
            var l = new List<string>();
            if (s == null) return l;
            foreach (var p in s.Split(',')) l.Add(p.Trim());
            return l;
        }

        /// <summary>"ease-out, cubic-bezier(0.2, 1.4, 0.4, 1)" gibi parantezli listeyi üst düzey virgülden böler.</summary>
        static List<string> Css2Liste(string s)
        {
            var l = new List<string>();
            int derinlik = 0, bas = 0;
            for (int i = 0; i < s.Length; i++)
            {
                if (s[i] == '(') derinlik++;
                else if (s[i] == ')') derinlik--;
                else if (s[i] == ',' && derinlik == 0)
                {
                    l.Add(s.Substring(bas, i - bas).Trim());
                    bas = i + 1;
                }
            }

            l.Add(s.Substring(bas).Trim());
            return l;
        }

        static string Sec(List<string> l, int i, string varsayilan) => l.Count == 0 ? varsayilan : l[i % l.Count];

        static float Saniye(string s)
        {
            s = s.Trim();
            if (s.EndsWith("ms")) return Sayi(s.Substring(0, s.Length - 2)) / 1000f;
            if (s.EndsWith("s")) return Sayi(s.Substring(0, s.Length - 1));
            return Sayi(s);
        }

        static float Sayi(string s) => float.Parse(s.Trim().Replace(',', '.'), NumberStyles.Float, CultureInfo.InvariantCulture);

        static float Bul(string metin, string desen, string alan, int grup = 1)
        {
            var m = Regex.Match(metin ?? "", desen);
            if (!m.Success) throw new FormatException(alan + " çözülemedi: '" + metin + "' ~ " + desen);
            return Sayi(m.Groups[grup].Value);
        }

        static void UcanSayi(Dictionary<string, object> u, UcanSayiAyari a)
        {
            if (u == null) throw new FormatException("animasyonlar_js.ucan_sayi yok");
            a.omur = (float)JsonCozucu.Sayi(u, "omur_sn");
            if (float.IsNaN(a.omur)) throw new FormatException("ucan_sayi.omur_sn yok");
            var yuk = JsonCozucu.Metin(u, "yukselme_px");
            a.yukselme = Bul(yuk, Eksi + @"\s*" + Ondalik + @"\s*·\s*k", "ucan_sayi.yukselme_px");
            a.satir = Bul(yuk, @"satır\s*·\s*" + Ondalik, "ucan_sayi.satir");
            a.ustOran = Bul(yuk, @"ekran_yük\s*·\s*" + Ondalik, "ucan_sayi.ust_oran");
            a.ustPx = Bul(yuk, @"ekran_yük\s*·\s*[\d.,]+\s*\+\s*" + Ondalik, "ucan_sayi.ust_px");
            a.yatayKayma = Bul(JsonCozucu.Metin(u, "yatay_kayma_px"), @"\[\s*" + Eksi + @"\s*" + Ondalik, "ucan_sayi.yatay_kayma_px");
            var olcek = JsonCozucu.Metin(u, "olcek");
            a.olcekTepeK = Bul(olcek, @"k\s*<\s*" + Ondalik, "ucan_sayi.olcek tepe");
            a.olcekBaslangic = Bul(olcek, @"iken\s*" + Ondalik + @"\s*\+", "ucan_sayi.olcek başlangıç");
            a.olcekEgim = Bul(olcek, @"\+\s*" + Ondalik + @"\s*k", "ucan_sayi.olcek eğim");
            a.olcekSon = Bul(olcek, @"sonra\s*" + Ondalik, "ucan_sayi.olcek son");
            a.solma = Bul(JsonCozucu.Metin(u, "opaklik"), @"<\s*" + Ondalik + @"\s*sn", "ucan_sayi.opaklik");
            var yig = JsonCozucu.Metin(u, "satir_yigma");
            a.yigmaUzaklikKare = Bul(yig, @"²\s*<\s*" + Ondalik, "ucan_sayi.satir_yigma uzaklık");
            a.yigmaSn = Bul(yig, @"son\s*" + Ondalik + @"\s*sn", "ucan_sayi.satir_yigma süre");
        }

        static float Ms(Dictionary<string, object> anim, string bolum, string alan)
        {
            var b = JsonCozucu.Nesne(anim, bolum) ?? throw new FormatException("animasyonlar_js." + bolum + " yok");
            if (!b.TryGetValue(alan, out var v)) throw new FormatException(bolum + "." + alan + " yok");
            if (v is double d) return (float)d;
            return Bul(v as string, @"^\s*" + Ondalik, bolum + "." + alan);
        }

        static void Zamanlar(Dictionary<string, object> anim, HudZamanlari z)
        {
            z.acilisSn = Ms(anim, "acilis_karti", "sure_ms") / 1000f;
            z.duyuruSn = Ms(anim, "duyuru_bandi", "sure_ms") / 1000f;
            z.bitisSn = Ms(anim, "bitis_karti", "sure_ms") / 1000f;
            z.sonucGecikmeSn = Bul(JsonCozucu.Metin(JsonCozucu.Nesne(anim, "bitis_karti"), "not"), Ondalik + @"\s*sn\s*sonra", "bitis_karti.not");
            z.bossCikisSn = Ms(anim, "boss_karti", "cikis_ms") / 1000f;
            z.bossSilinmeSn = Ms(anim, "boss_karti", "silinme_ms") / 1000f;
            z.ustaVinyetSn = Ms(anim, "usta_vinyet", "sure_ms") / 1000f;
            z.parlamaSn = Ms(anim, "parlama", "sure_ms") / 1000f;
            z.otoIpucuSn = Ms(anim, "oto_ipucu", "sure_ms") / 1000f;
            var bas = JsonCozucu.Nesne(anim, "bas_ustu_cubuk");
            z.basUstuKenar = Bul(JsonCozucu.Metin(bas, "konum"), @"hw/2\s*\+\s*" + Ondalik, "bas_ustu_cubuk.konum");
            z.basUstuBosluk = Bul(JsonCozucu.Metin(bas, "cakisma"), @"en az\s*" + Ondalik, "bas_ustu_cubuk.cakisma");
            z.dusukCanOrani = Bul(JsonCozucu.Metin(bas, "can_genislik"), @"<\s*%\s*" + Ondalik, "bas_ustu_cubuk.can_genislik") / 100f;
        }
    }
}
