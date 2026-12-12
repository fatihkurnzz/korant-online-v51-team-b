// Tasarım jetonlarındaki hesaplanmış CSS değerlerini çözen saf yardımcılar (tarayıcı getComputedStyle biçimi:
// "rgb(…)", "rgba(…)", "14px", "matrix(…)", "polygon(…)", "linear-gradient(…)", gölge listeleri).
using System;
using System.Collections.Generic;
using System.Globalization;

namespace Korant.Arayuz.Bilesenler
{
    /// <summary>box-shadow / text-shadow / drop-shadow öğesi (CSS px).</summary>
    public struct Golge
    {
        public Rgba Renk;
        public double X, Y, Bulaniklik, Yayilma;
        public bool Ic;
    }

    /// <summary>filter: grayscale / brightness / opacity / drop-shadow.</summary>
    public sealed class Filtre
    {
        public double GriTon;
        public double Parlaklik = 1;
        public double Opaklik = 1;
        public readonly List<Golge> DusenGolgeler = new List<Golge>();
        public bool Etkisiz => GriTon <= 0 && Math.Abs(Parlaklik - 1) < 1e-9 && Math.Abs(Opaklik - 1) < 1e-9 && DusenGolgeler.Count == 0;
    }

    public enum GradyanTuru
    {
        Dogrusal,
        Radyal,
    }

    public struct GradyanDuragi
    {
        public Rgba Renk;
        /// <summary>Konum: kutu oranı (0..1) ya da px; ikisi de NaN ise CSS kuralıyla dağıtılır (Gradyan.Coz).</summary>
        public double Konum, KonumPx;
    }

    public enum RadyalBoyut
    {
        EnUzakKose,
        EnYakinKenar,
        EnUzakKenar,
        EnYakinKose,
        Acik,
    }

    /// <summary>linear-gradient (açılı) ya da radial-gradient (daire/elips, boyut anahtar sözcükleri).</summary>
    public sealed class Gradyan
    {
        public GradyanTuru Tur;
        /// <summary>CSS açısı (derece): 180 = yukarıdan aşağı (varsayılan), 90 = soldan sağa.</summary>
        public double Aci = 180;
        public readonly List<GradyanDuragi> Duraklar = new List<GradyanDuragi>();
        public bool Daire;
        public RadyalBoyut Boyut = RadyalBoyut.EnUzakKose;
        /// <summary>Radyal merkez, kutunun oranı (CSS "at 50% 40%").</summary>
        public double MerkezX = 0.5, MerkezY = 0.5;
        /// <summary>Açık boyut ("120% 90%"), kutunun oranı.</summary>
        public double YariX = double.NaN, YariY = double.NaN;

        /// <summary>Gradyan çizgisi uzunluğu (doğrusal) ya da yatay yarıçap (radyal); px duraklarının oranı buna göre.</summary>
        public double CizgiUzunlugu(double g, double yuk)
        {
            if (Tur == GradyanTuru.Dogrusal)
            {
                double r = Aci * Math.PI / 180;
                return Math.Abs(g * Math.Sin(r)) + Math.Abs(yuk * Math.Cos(r));
            }

            return Yaricap(g, yuk).rx;
        }

        /// <summary>Durakları 0..1 oranına çözer (px → oran, eksik konumlar eşit aralık, geri gidenler düzeltilir).</summary>
        public List<GradyanDuragi> Coz(double uzunluk)
        {
            var d = new List<GradyanDuragi>(Duraklar.Count);
            foreach (var x in Duraklar)
            {
                double k = !double.IsNaN(x.Konum) ? x.Konum : !double.IsNaN(x.KonumPx) && uzunluk > 0 ? x.KonumPx / uzunluk : double.NaN;
                d.Add(new GradyanDuragi { Renk = x.Renk, Konum = k, KonumPx = double.NaN });
            }

            Css.DuraklariDuzelt(d);
            return d;
        }

        public static Rgba Renk(List<GradyanDuragi> d, double t)
        {
            if (d.Count == 0) return Rgba.Saydam;
            if (t <= d[0].Konum) return d[0].Renk;
            for (int i = 1; i < d.Count; i++)
            {
                if (t > d[i].Konum) continue;
                double a = d[i].Konum - d[i - 1].Konum;
                return a <= 0 ? d[i].Renk : Rgba.Ara(d[i - 1].Renk, d[i].Renk, (t - d[i - 1].Konum) / a);
            }

            return d[d.Count - 1].Renk;
        }

        /// <summary>Kutu içi nokta (sol üst köken, y aşağı) için gradyan parametresi t.</summary>
        public double Parametre(double x, double y, double g, double yuk)
        {
            if (Tur == GradyanTuru.Dogrusal)
            {
                double r = Aci * Math.PI / 180;
                double dx = Math.Sin(r), dy = -Math.Cos(r);
                double l = CizgiUzunlugu(g, yuk);
                return l <= 0 ? 0 : ((x - g / 2) * dx + (y - yuk / 2) * dy) / l + 0.5;
            }

            var (rx, ry) = Yaricap(g, yuk);
            double cx = MerkezX * g, cy = MerkezY * yuk;
            double ux = rx <= 0 ? 0 : (x - cx) / rx, uy = ry <= 0 ? 0 : (y - cy) / ry;
            return Math.Sqrt(ux * ux + uy * uy);
        }

        public Rgba Renk(double x, double y, double g, double yuk) => Renk(Coz(CizgiUzunlugu(g, yuk)), Parametre(x, y, g, yuk));

        /// <summary>CSS Images 3 §3.2: radyal gradyan boyutu.</summary>
        public (double rx, double ry) Yaricap(double g, double yuk)
        {
            double cx = MerkezX * g, cy = MerkezY * yuk;
            if (Boyut == RadyalBoyut.Acik && !double.IsNaN(YariX))
                return (YariX * g, double.IsNaN(YariY) ? YariX * g : YariY * yuk);
            double yakX = Math.Min(cx, g - cx), yakY = Math.Min(cy, yuk - cy);
            double uzX = Math.Max(cx, g - cx), uzY = Math.Max(cy, yuk - cy);
            switch (Boyut)
            {
                case RadyalBoyut.EnYakinKenar:
                    return Daire ? (Math.Min(yakX, yakY), Math.Min(yakX, yakY)) : (yakX, yakY);
                case RadyalBoyut.EnUzakKenar:
                    return Daire ? (Math.Max(uzX, uzY), Math.Max(uzX, uzY)) : (uzX, uzY);
                case RadyalBoyut.EnYakinKose:
                {
                    double r = Math.Sqrt(yakX * yakX + yakY * yakY);
                    if (Daire) return (r, r);
                    return yakX <= 0 || yakY <= 0 ? (0, 0) : (yakX * Math.Sqrt(2), yakY * Math.Sqrt(2));
                }
                default:
                {
                    double r = Math.Sqrt(uzX * uzX + uzY * uzY);
                    if (Daire) return (r, r);
                    // elips: en-yakın-kenar oranıyla en uzak köşeden geçer
                    double ox = Math.Max(yakX, 1e-9), oy = Math.Max(yakY, 1e-9);
                    double k = Math.Sqrt(uzX / ox * (uzX / ox) + uzY / oy * (uzY / oy));
                    return (ox * k, oy * k);
                }
            }
        }
    }

    /// <summary>"N% + M px" biçimli koordinat (clip-path polygon noktası).</summary>
    public struct OranPx
    {
        public double Oran, Px;
        public double Deger(double boyut) => Oran * boyut + Px;
    }

    /// <summary>clip-path: polygon(...) noktaları (CSS sol üst köken, y aşağı).</summary>
    public sealed class KirpmaCokgeni
    {
        public readonly List<OranPx> X = new List<OranPx>();
        public readonly List<OranPx> Y = new List<OranPx>();
        public int Sayi => X.Count;

        /// <summary>Kutu boyutunda (CSS px) noktalar.</summary>
        public List<(double x, double y)> Noktalar(double g, double yuk)
        {
            var l = new List<(double, double)>(X.Count);
            for (int i = 0; i < X.Count; i++) l.Add((X[i].Deger(g), Y[i].Deger(yuk)));
            return l;
        }
    }

    public enum ArkaKatmanTuru
    {
        Sprite,
        Dogrusal,
        Radyal,
        Url,
    }

    public sealed class ArkaKatmanCss
    {
        public ArkaKatmanTuru Tur;
        public string Yol; // sprite(...) / url(...)
        public Gradyan Gradyan;
    }

    public static class Css
    {
        static readonly CultureInfo Kultur = CultureInfo.InvariantCulture;

        // ---------------- uzunluk ----------------

        /// <summary>"14px", "-13px", "0", "0.5" → px. "%", "auto", null → false.</summary>
        public static bool Px(string s, out double px)
        {
            px = double.NaN;
            if (string.IsNullOrEmpty(s)) return false;
            s = s.Trim();
            if (s.EndsWith("px", StringComparison.Ordinal)) s = s.Substring(0, s.Length - 2);
            else if (s.EndsWith("%", StringComparison.Ordinal) || s == "auto" || s == "normal" || s == "none") return false;
            return double.TryParse(s, NumberStyles.Float, Kultur, out px);
        }

        public static double PxVeya(string s, double varsayilan) => Px(s, out var v) ? v : varsayilan;

        /// <summary>"50%" → 0.5.</summary>
        public static bool Yuzde(string s, out double oran)
        {
            oran = double.NaN;
            if (string.IsNullOrEmpty(s)) return false;
            s = s.Trim();
            if (!s.EndsWith("%", StringComparison.Ordinal)) return false;
            if (!double.TryParse(s.Substring(0, s.Length - 1), NumberStyles.Float, Kultur, out var v)) return false;
            oran = v / 100;
            return true;
        }

        /// <summary>
        /// Dört kenar (üst, sağ, alt, sol) CSS px. Girdi: "10px 6px 5px" (CSS kısaltma kuralı) ya da jetonlardaki
        /// [üst, sağ, alt, sol] dizisi (null = tanımsız → NaN).
        /// </summary>
        public static double[] Dortlu(object deger)
        {
            var d = new[] { double.NaN, double.NaN, double.NaN, double.NaN };
            if (deger is string s)
            {
                var p = Bol(s, ' ');
                if (p.Count == 0) return d;
                var v = new double[p.Count];
                for (int i = 0; i < p.Count; i++) v[i] = Px(p[i], out var x) ? x : double.NaN;
                switch (v.Length)
                {
                    case 1: d[0] = d[1] = d[2] = d[3] = v[0]; break;
                    case 2: d[0] = d[2] = v[0]; d[1] = d[3] = v[1]; break;
                    case 3: d[0] = v[0]; d[1] = d[3] = v[1]; d[2] = v[2]; break;
                    default: d[0] = v[0]; d[1] = v[1]; d[2] = v[2]; d[3] = v[3]; break;
                }
            }
            else if (deger is List<object> l)
            {
                for (int i = 0; i < 4 && i < l.Count; i++)
                {
                    if (l[i] is string t && Px(t, out var x)) d[i] = x;
                    else if (l[i] is double y) d[i] = y;
                }
            }
            else if (deger is double z) d[0] = d[1] = d[2] = d[3] = z;

            return d;
        }

        /// <summary>CSS border-image-slice "34 88 fill" → (üst, sağ, alt, sol, dolgu).</summary>
        public static bool Dilim(string s, out double[] trbl, out bool dolgu)
        {
            trbl = null;
            dolgu = false;
            if (string.IsNullOrEmpty(s)) return false;
            var p = Bol(s, ' ');
            var sayilar = new List<double>();
            foreach (var t in p)
            {
                if (t == "fill")
                {
                    dolgu = true;
                    continue;
                }

                if (double.TryParse(t, NumberStyles.Float, Kultur, out var v)) sayilar.Add(v);
                else return false;
            }

            if (sayilar.Count == 0) return false;
            var metin = new System.Text.StringBuilder();
            foreach (var x in sayilar) metin.Append(x.ToString(Kultur)).Append("px ");
            trbl = Dortlu(metin.ToString().Trim());
            return true;
        }

        // ---------------- renk ----------------

        public static bool Renk(string s, out Rgba renk)
        {
            renk = Rgba.Saydam;
            if (string.IsNullOrEmpty(s)) return false;
            s = s.Trim();
            if (s == "transparent") return true;
            if (s[0] == '#') return Hex(s, out renk);
            int ac = s.IndexOf('(');
            if (ac < 0 || !s.EndsWith(")", StringComparison.Ordinal)) return false;
            var ad = s.Substring(0, ac).Trim();
            if (ad != "rgb" && ad != "rgba") return false;
            var ic = s.Substring(ac + 1, s.Length - ac - 2).Replace('/', ',');
            var p = Bol(ic, ',', ' ');
            if (p.Count < 3) return false;
            var v = new double[4];
            v[3] = 1;
            for (int i = 0; i < p.Count && i < 4; i++)
            {
                var t = p[i];
                bool yuzde = t.EndsWith("%", StringComparison.Ordinal);
                if (yuzde) t = t.Substring(0, t.Length - 1);
                if (!double.TryParse(t, NumberStyles.Float, Kultur, out var x)) return false;
                v[i] = i < 3 ? (yuzde ? x / 100 : x / 255) : (yuzde ? x / 100 : x);
            }

            renk = new Rgba(v[0], v[1], v[2], v[3]);
            return true;
        }

        public static bool Hex(string s, out Rgba renk)
        {
            renk = Rgba.Saydam;
            s = s.TrimStart('#');
            if (s.Length == 3 || s.Length == 4)
            {
                var g = new System.Text.StringBuilder();
                foreach (var c in s) g.Append(c).Append(c);
                s = g.ToString();
            }

            if (s.Length != 6 && s.Length != 8) return false;
            if (!uint.TryParse(s, NumberStyles.HexNumber, Kultur, out var u)) return false;
            if (s.Length == 6) u = (u << 8) | 0xFF;
            renk = new Rgba(((u >> 24) & 0xFF) / 255.0, ((u >> 16) & 0xFF) / 255.0, ((u >> 8) & 0xFF) / 255.0, (u & 0xFF) / 255.0);
            return true;
        }

        // ---------------- gölge ----------------

        /// <summary>"rgb(0, 0, 0) 0px 1px 2px, rgba(…) 0px 0px 6px" ya da box-shadow (spread, inset) listesi.</summary>
        public static List<Golge> Golgeler(string s)
        {
            var l = new List<Golge>();
            if (string.IsNullOrEmpty(s) || s.Trim() == "none") return l;
            foreach (var parca in UstDuzeyBol(s, ','))
            {
                var g = new Golge { Renk = Rgba.Siyah };
                var uzunluklar = new List<double>();
                foreach (var t in UstDuzeyBol(parca, ' '))
                {
                    if (t == "inset") g.Ic = true;
                    else if (Px(t, out var x)) uzunluklar.Add(x);
                    else if (Renk(t, out var r)) g.Renk = r;
                }

                if (uzunluklar.Count < 2) continue;
                g.X = uzunluklar[0];
                g.Y = uzunluklar[1];
                if (uzunluklar.Count > 2) g.Bulaniklik = uzunluklar[2];
                if (uzunluklar.Count > 3) g.Yayilma = uzunluklar[3];
                l.Add(g);
            }

            return l;
        }

        // ---------------- filtre / dönüşüm ----------------

        public static Filtre Filtre(string s)
        {
            var f = new Filtre();
            if (string.IsNullOrEmpty(s) || s.Trim() == "none") return f;
            foreach (var (ad, arg) in Islevler(s))
            {
                switch (ad)
                {
                    case "grayscale": f.GriTon = OranVeyaSayi(arg, 1); break;
                    case "brightness": f.Parlaklik = OranVeyaSayi(arg, 1); break;
                    case "opacity": f.Opaklik = OranVeyaSayi(arg, 1); break;
                    case "drop-shadow": f.DusenGolgeler.AddRange(Golgeler(arg)); break;
                }
            }

            return f;
        }

        /// <summary>transform: matrix(a,b,c,d,e,f) / translate(x,y) / translateX / translateY → öteleme (CSS px).</summary>
        public static bool Oteleme(string s, out double x, out double y)
        {
            x = y = 0;
            if (string.IsNullOrEmpty(s) || s.Trim() == "none") return false;
            bool bulundu = false;
            foreach (var (ad, arg) in Islevler(s))
            {
                var p = Bol(arg, ',', ' ');
                switch (ad)
                {
                    case "matrix" when p.Count == 6:
                        x += double.Parse(p[4], Kultur);
                        y += double.Parse(p[5], Kultur);
                        bulundu = true;
                        break;
                    case "translate":
                        if (p.Count > 0) x += PxVeya(p[0], 0);
                        if (p.Count > 1) y += PxVeya(p[1], 0);
                        bulundu = true;
                        break;
                    case "translateX":
                        x += PxVeya(p[0], 0);
                        bulundu = true;
                        break;
                    case "translateY":
                        y += PxVeya(p[0], 0);
                        bulundu = true;
                        break;
                }
            }

            return bulundu;
        }

        // ---------------- arka plan ----------------

        /// <summary>background-image katmanları, CSS sırasıyla (ilk katman en üstte).</summary>
        public static List<ArkaKatmanCss> ArkaKatmanlar(string s)
        {
            var l = new List<ArkaKatmanCss>();
            if (string.IsNullOrEmpty(s) || s.Trim() == "none") return l;
            foreach (var (ad, arg) in Islevler(s))
            {
                switch (ad)
                {
                    case "sprite": l.Add(new ArkaKatmanCss { Tur = ArkaKatmanTuru.Sprite, Yol = arg.Trim().Trim('"') }); break;
                    case "url": l.Add(new ArkaKatmanCss { Tur = ArkaKatmanTuru.Url, Yol = arg.Trim().Trim('"') }); break;
                    case "linear-gradient": l.Add(new ArkaKatmanCss { Tur = ArkaKatmanTuru.Dogrusal, Gradyan = DogrusalGradyan(arg) }); break;
                    case "radial-gradient": l.Add(new ArkaKatmanCss { Tur = ArkaKatmanTuru.Radyal, Gradyan = RadyalGradyan(arg) }); break;
                }
            }

            return l;
        }

        static Gradyan DogrusalGradyan(string arg)
        {
            var g = new Gradyan { Tur = GradyanTuru.Dogrusal };
            var p = UstDuzeyBol(arg, ',');
            int bas = 0;
            if (p.Count > 0 && Aci(p[0], out var aci))
            {
                g.Aci = aci;
                bas = 1;
            }

            for (int i = bas; i < p.Count; i++) DurakEkle(g, p[i]);
            return g;
        }

        /// <summary>"90deg", "0.5turn", "to right", "to bottom" … → CSS açısı.</summary>
        public static bool Aci(string s, out double derece)
        {
            derece = 180;
            s = s.Trim();
            if (s.StartsWith("to ", StringComparison.Ordinal))
            {
                bool ust = s.Contains("top"), alt = s.Contains("bottom"), sag = s.Contains("right"), sol = s.Contains("left");
                double x = sag ? 1 : sol ? -1 : 0, y = alt ? 1 : ust ? -1 : 0; // köşe yönleri kare kutu varsayımıyla
                derece = (Math.Atan2(x, -y) * 180 / Math.PI + 360) % 360;
                return true;
            }

            string[] birimler = { "deg", "grad", "rad", "turn" };
            double[] carpanlar = { 1, 0.9, 180 / Math.PI, 360 };
            for (int i = 0; i < birimler.Length; i++)
            {
                if (!s.EndsWith(birimler[i], StringComparison.Ordinal)) continue;
                if (!double.TryParse(s.Substring(0, s.Length - birimler[i].Length), NumberStyles.Float, Kultur, out var v)) return false;
                derece = v * carpanlar[i];
                return true;
            }

            return false;
        }

        static Gradyan RadyalGradyan(string arg)
        {
            var g = new Gradyan { Tur = GradyanTuru.Radyal };
            var p = UstDuzeyBol(arg, ',');
            int bas = 0;
            if (p.Count > 0 && !Renk(UstDuzeyBol(p[0], ' ')[0], out _))
            {
                bas = 1;
                var tanim = UstDuzeyBol(p[0], ' ');
                int at = tanim.IndexOf("at");
                var boyut = at < 0 ? tanim : tanim.GetRange(0, at);
                var oranlar = new List<double>();
                foreach (var t in boyut)
                {
                    switch (t)
                    {
                        case "circle": g.Daire = true; break;
                        case "ellipse": g.Daire = false; break;
                        case "closest-side": g.Boyut = RadyalBoyut.EnYakinKenar; break;
                        case "farthest-side": g.Boyut = RadyalBoyut.EnUzakKenar; break;
                        case "closest-corner": g.Boyut = RadyalBoyut.EnYakinKose; break;
                        case "farthest-corner": g.Boyut = RadyalBoyut.EnUzakKose; break;
                        default:
                            if (Yuzde(t, out var o)) oranlar.Add(o);
                            break;
                    }
                }

                if (oranlar.Count > 0)
                {
                    g.Boyut = RadyalBoyut.Acik;
                    g.YariX = oranlar[0];
                    g.YariY = oranlar.Count > 1 ? oranlar[1] : double.NaN;
                }

                if (at >= 0)
                {
                    if (tanim.Count > at + 1) g.MerkezX = KonumOrani(tanim[at + 1], true);
                    if (tanim.Count > at + 2) g.MerkezY = KonumOrani(tanim[at + 2], false);
                }
            }

            for (int i = bas; i < p.Count; i++) DurakEkle(g, p[i]);
            return g;
        }

        static double KonumOrani(string t, bool yatay)
        {
            if (Yuzde(t, out var o)) return o;
            switch (t)
            {
                case "left":
                case "top": return 0;
                case "right":
                case "bottom": return 1;
                default: return 0.5;
            }
        }

        static void DurakEkle(Gradyan g, string s)
        {
            var t = UstDuzeyBol(s, ' ');
            if (t.Count == 0 || !Renk(t[0], out var r)) return;
            var d = new GradyanDuragi { Renk = r, Konum = double.NaN, KonumPx = double.NaN };
            if (t.Count > 1)
            {
                if (Yuzde(t[1], out var k)) d.Konum = k;
                else if (Px(t[1], out var px)) d.KonumPx = px;
            }

            g.Duraklar.Add(d);
            if (t.Count > 2) // "renk 10% 20%": iki konumlu durak = iki durak
            {
                var e = new GradyanDuragi { Renk = r, Konum = double.NaN, KonumPx = double.NaN };
                if (Yuzde(t[2], out var k2)) e.Konum = k2;
                else if (Px(t[2], out var px2)) e.KonumPx = px2;
                g.Duraklar.Add(e);
            }
        }

        /// <summary>CSS: konumsuz ilk durak 0, son durak 1, aradakiler komşular arasında eşit aralıklı; geri giden konum öncekine eşitlenir.</summary>
        public static void DuraklariDuzelt(List<GradyanDuragi> d)
        {
            if (d.Count == 0) return;
            GradyanDuragi K(int i, double k) => new GradyanDuragi { Renk = d[i].Renk, Konum = k, KonumPx = double.NaN };
            if (double.IsNaN(d[0].Konum)) d[0] = K(0, 0);
            if (double.IsNaN(d[d.Count - 1].Konum)) d[d.Count - 1] = K(d.Count - 1, Math.Max(1, d[0].Konum));
            for (int i = 1; i < d.Count; i++) // önce geri gidenler (tanımlı konumlar arasında)
                if (!double.IsNaN(d[i].Konum) && d[i].Konum < EnBuyukOnceki(d, i))
                    d[i] = K(i, EnBuyukOnceki(d, i));
            for (int i = 1; i < d.Count; i++)
            {
                if (!double.IsNaN(d[i].Konum)) continue;
                int j = i;
                while (double.IsNaN(d[j].Konum)) j++;
                double a = d[i - 1].Konum, b = d[j].Konum;
                for (int k = i; k < j; k++) d[k] = K(k, a + (b - a) * (k - i + 1) / (j - i + 1));
            }
        }

        static double EnBuyukOnceki(List<GradyanDuragi> d, int i)
        {
            double m = double.MinValue;
            for (int k = 0; k < i; k++)
                if (!double.IsNaN(d[k].Konum))
                    m = Math.Max(m, d[k].Konum);
            return m;
        }

        // ---------------- clip-path ----------------

        public static KirpmaCokgeni Cokgen(string s)
        {
            if (string.IsNullOrEmpty(s)) return null;
            foreach (var (ad, arg) in Islevler(s))
            {
                if (ad != "polygon") continue;
                var c = new KirpmaCokgeni();
                foreach (var nokta in UstDuzeyBol(arg, ','))
                {
                    var xy = UstDuzeyBol(nokta, ' ');
                    if (xy.Count != 2 || !OranPxCoz(xy[0], out var x) || !OranPxCoz(xy[1], out var y)) return null;
                    c.X.Add(x);
                    c.Y.Add(y);
                }

                return c.Sayi >= 3 ? c : null;
            }

            return null;
        }

        /// <summary>"0px", "58%", "calc(58% + 5px)", "calc(100% - 10px)".</summary>
        public static bool OranPxCoz(string s, out OranPx d)
        {
            d = default;
            s = s.Trim();
            if (s.StartsWith("calc(", StringComparison.Ordinal) && s.EndsWith(")", StringComparison.Ordinal))
            {
                var ic = Bol(s.Substring(5, s.Length - 6), ' ');
                if (ic.Count != 3 || (ic[1] != "+" && ic[1] != "-")) return false;
                if (!OranPxCoz(ic[0], out var a) || !OranPxCoz(ic[2], out var b)) return false;
                double isaret = ic[1] == "+" ? 1 : -1;
                d = new OranPx { Oran = a.Oran + isaret * b.Oran, Px = a.Px + isaret * b.Px };
                return true;
            }

            if (Yuzde(s, out var o))
            {
                d = new OranPx { Oran = o };
                return true;
            }

            if (Px(s, out var px))
            {
                d = new OranPx { Px = px };
                return true;
            }

            return false;
        }

        // ---------------- yazı ----------------

        /// <summary>"Cinzel, Georgia, serif" → "Cinzel".</summary>
        public static string IlkAile(string s)
        {
            if (string.IsNullOrEmpty(s)) return null;
            var p = UstDuzeyBol(s, ',');
            return p.Count == 0 ? null : p[0].Trim().Trim('"', '\'');
        }

        // ---------------- ayrıştırma yardımcıları ----------------

        static double OranVeyaSayi(string s, double varsayilan)
        {
            s = s.Trim();
            if (Yuzde(s, out var o)) return o;
            return double.TryParse(s, NumberStyles.Float, Kultur, out var v) ? v : varsayilan;
        }

        /// <summary>"ad(arg) ad2(arg2)" → (ad, arg) çiftleri (iç içe parantez korunur).</summary>
        public static List<(string ad, string arg)> Islevler(string s)
        {
            var l = new List<(string, string)>();
            int i = 0;
            while (i < s.Length)
            {
                while (i < s.Length && (s[i] == ' ' || s[i] == ',')) i++;
                int bas = i;
                while (i < s.Length && s[i] != '(' && s[i] != ' ' && s[i] != ',') i++;
                if (i >= s.Length || s[i] != '(')
                {
                    continue;
                }

                var ad = s.Substring(bas, i - bas);
                int derinlik = 0, argBas = i + 1;
                for (; i < s.Length; i++)
                {
                    if (s[i] == '(') derinlik++;
                    else if (s[i] == ')' && --derinlik == 0) break;
                }

                l.Add((ad, s.Substring(argBas, Math.Min(i, s.Length) - argBas)));
                i++;
            }

            return l;
        }

        /// <summary>Parantez dışındaki ayırıcıdan böler, boşları atar.</summary>
        public static List<string> UstDuzeyBol(string s, char ayirici)
        {
            var l = new List<string>();
            int derinlik = 0, bas = 0;
            for (int i = 0; i <= s.Length; i++)
            {
                if (i < s.Length)
                {
                    char c = s[i];
                    if (c == '(') derinlik++;
                    else if (c == ')') derinlik--;
                    if (c != ayirici || derinlik != 0) continue;
                }

                var t = s.Substring(bas, i - bas).Trim();
                if (t.Length > 0) l.Add(t);
                bas = i + 1;
            }

            return l;
        }

        static List<string> Bol(string s, params char[] ayiricilar)
        {
            var l = new List<string>();
            foreach (var t in s.Split(ayiricilar, StringSplitOptions.RemoveEmptyEntries))
            {
                var u = t.Trim();
                if (u.Length > 0) l.Add(u);
            }

            return l;
        }
    }
}
