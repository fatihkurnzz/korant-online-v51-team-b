// Jeton bileşenlerinin parça ağacı (prefab üreticisi için; saf, sınanır). Her bileşenin bütün durumlarındaki
// parçaların birleşimi alınır; ebeveyn web seçicisinden çıkarılır (seçicinin sondan bir önceki adımı hangi parçanın
// son adımıyla eşleşiyorsa — durum sınıfları atılarak: etiket + #kimlik + ilk sınıf). Dikdörtgen: temel durumun
// 880×406 ölçümü (yoksa ilk ölçülen durum; halka göre farklıysa Elentha). Ölçülmemiş (0×0) parça ebeveynini doldurur.
// Gizli durumlar: parçanın display:none olduğu ya da hiç bulunmadığı durumlar (web'de o durumda öğe yok).
using System;
using System.Collections.Generic;
using Korant.Arayuz.Bilesenler;

namespace Korant.Savas.Arayuz
{
    public sealed class ParcaDugumu
    {
        public string ad, ebeveyn, secici;
        /// <summary>880×406 CSS px, tuvalin sol üstüne göre.</summary>
        public Dikdortgen konum;
        public bool olculdu;
        public string ornekMetin;
        public readonly List<string> durumlar = new List<string>();
        public readonly List<string> gizliDurumlar = new List<string>();
        public bool HepGizli(int durumSayisi) => gizliDurumlar.Count >= durumSayisi;
    }

    public sealed class BilesenAgaci
    {
        public string ad, temelDurum;
        public readonly List<string> durumlar = new List<string>();
        /// <summary>Ebeveynler çocuklardan önce gelir.</summary>
        public readonly List<ParcaDugumu> parcalar = new List<ParcaDugumu>();

        public ParcaDugumu Bul(string parca)
        {
            for (int i = 0; i < parcalar.Count; i++)
                if (parcalar[i].ad == parca)
                    return parcalar[i];
            return null;
        }

        public IEnumerable<ParcaDugumu> Cocuklar(string ebeveyn)
        {
            for (int i = 0; i < parcalar.Count; i++)
                if (parcalar[i].ebeveyn == ebeveyn)
                    yield return parcalar[i];
        }

        /// <summary>Ebeveyne göre konum (CSS px; ebeveyn yoksa tuvale göre).</summary>
        public Dikdortgen Goreli(ParcaDugumu p)
        {
            var e = p.ebeveyn == null ? null : Bul(p.ebeveyn);
            if (e == null) return p.konum;
            return new Dikdortgen(p.konum.x - e.konum.x, p.konum.y - e.konum.y, p.konum.g, p.konum.yuk);
        }
    }

    public static class HudAgaci
    {
        public static Dictionary<string, BilesenAgaci> Oku(string jetonMetni, string halk = "Elentha")
        {
            var jeton = JsonCozucu.Coz(jetonMetni) as Dictionary<string, object> ?? throw new FormatException("jeton kökü nesne değil");
            var bilesenler = JsonCozucu.Nesne(jeton, "bilesenler") ?? throw new FormatException("bilesenler yok");
            var sonuc = new Dictionary<string, BilesenAgaci>(StringComparer.Ordinal);
            foreach (var b in bilesenler)
                sonuc[b.Key] = Bilesen(b.Key, b.Value as Dictionary<string, object>, halk);
            return sonuc;
        }

        static BilesenAgaci Bilesen(string ad, Dictionary<string, object> b, string halk)
        {
            var a = new BilesenAgaci { ad = ad, temelDurum = JsonCozucu.Metin(b, "temel_durum") };
            var durumlar = JsonCozucu.Nesne(b, "durumlar") ?? new Dictionary<string, object>();
            foreach (var d in durumlar) a.durumlar.Add(d.Key);
            if (a.temelDurum == null || !durumlar.ContainsKey(a.temelDurum)) a.temelDurum = a.durumlar.Count > 0 ? a.durumlar[0] : null;

            // temel durum önce: dikdörtgen ve örnek metin ondan
            var sira = new List<string> { a.temelDurum };
            foreach (var d in a.durumlar)
                if (d != a.temelDurum)
                    sira.Add(d);
            var gorulen = new Dictionary<string, ParcaDugumu>(StringComparer.Ordinal);
            var gorunurDurumlar = new Dictionary<string, HashSet<string>>(StringComparer.Ordinal);
            foreach (var d in sira)
            {
                if (d == null) continue;
                var parcalar = JsonCozucu.Nesne(JsonCozucu.Nesne(durumlar, d), "parcalar");
                if (parcalar == null) continue;
                foreach (var p in parcalar)
                {
                    var pv = p.Value as Dictionary<string, object>;
                    if (!gorulen.TryGetValue(p.Key, out var dugum))
                    {
                        dugum = new ParcaDugumu { ad = p.Key, secici = JsonCozucu.Metin(pv, "web_secici") ?? "" };
                        gorulen[p.Key] = dugum;
                        gorunurDurumlar[p.Key] = new HashSet<string>(StringComparer.Ordinal);
                        a.parcalar.Add(dugum);
                    }

                    dugum.durumlar.Add(d);
                    if (!dugum.olculdu && Konum(pv, halk, out var r))
                    {
                        dugum.konum = r;
                        dugum.olculdu = true;
                    }

                    if (dugum.ornekMetin == null) dugum.ornekMetin = Metin(pv, halk);
                    if (Display(pv, halk) != "none") gorunurDurumlar[p.Key].Add(d);
                }
            }

            foreach (var p in a.parcalar)
            foreach (var d in a.durumlar)
                if (!gorunurDurumlar[p.ad].Contains(d))
                    p.gizliDurumlar.Add(d);

            Ebeveynler(a);
            Sirala(a);
            foreach (var p in a.parcalar)
            {
                if (p.olculdu) continue;
                // ölçülmemiş: ebeveynini doldurur (ebeveyn de ölçülmemişse tuvalin sol üstü, 0×0)
                var e = p.ebeveyn == null ? null : a.Bul(p.ebeveyn);
                if (e != null) p.konum = e.konum;
            }

            return a;
        }

        static bool Konum(Dictionary<string, object> pv, string halk, out Dikdortgen r)
        {
            r = default;
            if (pv == null || !pv.TryGetValue("konum_px_880x406", out var k)) return false;
            if (k is Dictionary<string, object> h)
            {
                if (!h.TryGetValue(halk, out k))
                    foreach (var v in h.Values)
                    {
                        k = v;
                        break;
                    }
            }

            if (!(k is List<object> l) || l.Count < 4) return false;
            double x = Convert.ToDouble(l[0]), y = Convert.ToDouble(l[1]), g = Convert.ToDouble(l[2]), yuk = Convert.ToDouble(l[3]);
            if (g <= 0 && yuk <= 0) return false;
            r = new Dikdortgen((float)x, (float)y, (float)g, (float)yuk);
            return true;
        }

        static string Metin(Dictionary<string, object> pv, string halk)
        {
            if (pv == null || !pv.TryGetValue("metin", out var m)) return null;
            if (m is string s) return s;
            if (m is Dictionary<string, object> h && h.TryGetValue(halk, out var hs)) return hs as string;
            return null;
        }

        static string Display(Dictionary<string, object> pv, string halk)
        {
            var d = JsonCozucu.Metin(JsonCozucu.Nesne(JsonCozucu.Nesne(pv, halk), "display"), "css");
            return d ?? JsonCozucu.Metin(JsonCozucu.Nesne(JsonCozucu.Nesne(pv, "ortak"), "display"), "css");
        }

        /// <summary>"button#bexit.rb.on" → "button#bexit"; "div.box.p25r" → "div.box"; "img" → "img".</summary>
        public static string Kisalt(string adim)
        {
            if (string.IsNullOrEmpty(adim)) return "";
            adim = adim.Trim();
            int i = 0;
            while (i < adim.Length && adim[i] != '.' && adim[i] != '#') i++;
            var etiket = adim.Substring(0, i);
            string kimlik = null, sinif = null;
            while (i < adim.Length)
            {
                char t = adim[i++];
                int bas = i;
                while (i < adim.Length && adim[i] != '.' && adim[i] != '#') i++;
                var ad = adim.Substring(bas, i - bas);
                if (t == '#' && kimlik == null) kimlik = ad;
                else if (t == '.' && sinif == null) sinif = ad;
            }

            return kimlik != null ? etiket + "#" + kimlik : sinif != null ? etiket + "." + sinif : etiket;
        }

        static string[] Adimlar(string secici, bool kisalt)
        {
            var a = secici.Split(new[] { " > " }, StringSplitOptions.RemoveEmptyEntries);
            for (int i = 0; i < a.Length; i++) a[i] = kisalt ? Kisalt(a[i]) : a[i].Trim();
            return a;
        }

        /// <summary>Önce tam adımla (bütün sınıflar; ör. div.yb.mp ≠ div.yb.hp), bulunamazsa kısaltılmış adımla
        /// (durum sınıfı farkı: button.skill.act.sel ↔ button.skill.basic) eşleştirir.</summary>
        static void Ebeveynler(BilesenAgaci a)
        {
            var tam = new Dictionary<string, string[]>(StringComparer.Ordinal);
            var kisa = new Dictionary<string, string[]>(StringComparer.Ordinal);
            foreach (var p in a.parcalar)
            {
                tam[p.ad] = Adimlar(p.secici, false);
                kisa[p.ad] = Adimlar(p.secici, true);
            }

            foreach (var p in a.parcalar)
            {
                int n = tam[p.ad].Length;
                for (int k = 2; k <= n && p.ebeveyn == null; k++)
                {
                    var en = EnIyi(a, p, k, tam) ?? EnIyi(a, p, k, kisa);
                    if (en != null) p.ebeveyn = en.ad;
                }
            }
        }

        static ParcaDugumu EnIyi(BilesenAgaci a, ParcaDugumu p, int k, Dictionary<string, string[]> adimlar)
        {
            var sa = adimlar[p.ad];
            var hedef = sa[sa.Length - k];
            ParcaDugumu en = null;
            int enIyi = -1;
            foreach (var q in a.parcalar)
            {
                if (q == p) continue;
                var sb = adimlar[q.ad];
                if (sb.Length == 0 || sb[sb.Length - 1] != hedef) continue;
                // aynı seçicili iki parça (ör. dugme / dugme_vurgulu) birbirinin ebeveyni olamaz
                if (sb.Length == sa.Length && Ayni(sb, sa)) continue;
                if (Ata(a, q, p)) continue;
                // bağlam uyumu: q'nun önceki adımları p'nin o noktadan önceki adımlarıyla ne kadar örtüşüyor
                int uyum = 0;
                for (int j = 2; j <= sb.Length && sa.Length - k - (j - 1) >= 0; j++)
                {
                    if (sb[sb.Length - j] != sa[sa.Length - k - (j - 1)]) break;
                    uyum++;
                }

                if (uyum > enIyi)
                {
                    enIyi = uyum;
                    en = q;
                }
            }

            return en;
        }

        static bool Ayni(string[] a, string[] b)
        {
            for (int i = 0; i < a.Length; i++)
                if (a[i] != b[i])
                    return false;
            return true;
        }

        /// <summary>q, p'nin soyundan mı (döngü önlemi)?</summary>
        static bool Ata(BilesenAgaci a, ParcaDugumu q, ParcaDugumu p)
        {
            var e = q;
            for (int i = 0; e != null && i < a.parcalar.Count; i++)
            {
                if (e == p) return true;
                e = e.ebeveyn == null ? null : a.Bul(e.ebeveyn);
            }

            return false;
        }

        static void Sirala(BilesenAgaci a)
        {
            var sirali = new List<ParcaDugumu>(a.parcalar.Count);
            void Ekle(string ebeveyn)
            {
                foreach (var p in a.parcalar)
                    if (p.ebeveyn == ebeveyn)
                    {
                        sirali.Add(p);
                        Ekle(p.ad);
                    }
            }

            Ekle(null);
            a.parcalar.Clear();
            a.parcalar.AddRange(sirali);
        }
    }
}
