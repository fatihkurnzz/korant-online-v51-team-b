// Kesik köşeli kutu (clip-path polygon) + arka plan rengi/gradyanı + box-shadow + kenarlık mesh'i (KesikKoseGrafik çağırır).
// Web'de çip, nadirlik rozeti, sayı rozeti, ipucu, sekme simgesi kutusu, modal başlığı ve içerik kutusu CSS ile çizilir
// (sprite yok); burada aynı geometri vertex renkleriyle üretilir — doku yok, tek malzeme, toplu çizime (batch) uygun.
// Koordinatlar: kutu yerel uzayı, sol üst köken, y AŞAĞI (CSS ile aynı); birim çağıranın birimi (Unity birimi).
// Bulanık gölgeler (blur) doğrusal alfa geçişli halkayla YAKLAŞIKTIR: kenarda %50, blur mesafesinde 0 (Gauss σ = blur/2).
using System;
using System.Collections.Generic;

namespace Korant.Arayuz.Bilesenler
{
    public struct Nokta
    {
        public double X, Y;

        public Nokta(double x, double y)
        {
            X = x;
            Y = y;
        }

        public override string ToString() => "(" + X.ToString("0.###", System.Globalization.CultureInfo.InvariantCulture) + ", " +
                                             Y.ToString("0.###", System.Globalization.CultureInfo.InvariantCulture) + ")";
    }

    public sealed class RenkliMesh
    {
        public readonly List<Nokta> Konum = new List<Nokta>();
        public readonly List<Rgba> Renk = new List<Rgba>();
        public readonly List<int> Ucgen = new List<int>();

        public void Temizle()
        {
            Konum.Clear();
            Renk.Clear();
            Ucgen.Clear();
        }

        public int Ekle(Nokta n, Rgba r)
        {
            Konum.Add(n);
            Renk.Add(r);
            return Konum.Count - 1;
        }
    }

    public static class KutuMeshHesabi
    {
        public const double YaklasikBulanikKenarAlfasi = 0.5;

        // ---------------- çokgen ----------------

        public static List<Nokta> Dikdortgen(double g, double yuk) =>
            new List<Nokta> { new Nokta(0, 0), new Nokta(g, 0), new Nokta(g, yuk), new Nokta(0, yuk) };

        public static List<Nokta> Cokgen(KirpmaCokgeni c, double birim, double g, double yuk)
        {
            if (c == null) return Dikdortgen(g, yuk);
            var l = new List<Nokta>(c.Sayi);
            for (int i = 0; i < c.Sayi; i++) l.Add(new Nokta(c.X[i].Oran * g + c.X[i].Px * birim, c.Y[i].Oran * yuk + c.Y[i].Px * birim));
            return Temizle(l);
        }

        /// <summary>Ardışık çakışan ve doğrusal (aradaki) noktaları atar.</summary>
        public static List<Nokta> Temizle(List<Nokta> p)
        {
            var l = new List<Nokta>(p.Count);
            foreach (var n in p)
                if (l.Count == 0 || Uzaklik(l[l.Count - 1], n) > 1e-9)
                    l.Add(n);
            if (l.Count > 1 && Uzaklik(l[0], l[l.Count - 1]) <= 1e-9) l.RemoveAt(l.Count - 1);
            for (int i = 0; l.Count > 3 && i < l.Count;)
            {
                var a = l[(i - 1 + l.Count) % l.Count];
                var b = l[i];
                var c = l[(i + 1) % l.Count];
                if (Math.Abs(Capraz(a, b, c)) < 1e-9) l.RemoveAt(i);
                else i++;
            }

            return l;
        }

        public static double Alan(List<Nokta> p)
        {
            double a = 0;
            for (int i = 0; i < p.Count; i++)
            {
                var s = p[i];
                var t = p[(i + 1) % p.Count];
                a += s.X * t.Y - t.X * s.Y;
            }

            return a / 2;
        }

        public static bool DisbukeyMi(List<Nokta> p)
        {
            if (p.Count < 3) return false;
            int isaret = 0;
            for (int i = 0; i < p.Count; i++)
            {
                double c = Capraz(p[i], p[(i + 1) % p.Count], p[(i + 2) % p.Count]);
                if (Math.Abs(c) < 1e-9) continue;
                int s = c > 0 ? 1 : -1;
                if (isaret == 0) isaret = s;
                else if (s != isaret) return false;
            }

            return true;
        }

        /// <summary>Dışbükey çokgeni d kadar içeri çeker (d &lt; 0: dışarı genişletir). Kenarlar paralel kaydırılıp kesiştirilir.</summary>
        public static List<Nokta> IceCek(List<Nokta> p, double d)
        {
            int n = p.Count;
            var sonuc = new List<Nokta>(n);
            if (n < 3 || d == 0)
            {
                sonuc.AddRange(p);
                return sonuc;
            }

            double yon = Alan(p) >= 0 ? 1 : -1;
            for (int i = 0; i < n; i++)
            {
                var onceki = p[(i - 1 + n) % n];
                var bu = p[i];
                var sonraki = p[(i + 1) % n];
                var n1 = IcNormal(onceki, bu, yon);
                var n2 = IcNormal(bu, sonraki, yon);
                // n1·q = n1·bu + d ; n2·q = n2·bu + d
                double c1 = n1.X * bu.X + n1.Y * bu.Y + d, c2 = n2.X * bu.X + n2.Y * bu.Y + d;
                double det = n1.X * n2.Y - n1.Y * n2.X;
                if (Math.Abs(det) < 1e-9) sonuc.Add(new Nokta(bu.X + n1.X * d, bu.Y + n1.Y * d));
                else sonuc.Add(new Nokta((c1 * n2.Y - n1.Y * c2) / det, (n1.X * c2 - c1 * n2.X) / det));
            }

            return sonuc;
        }

        /// <summary>Sutherland–Hodgman: çokgenin eksen = k doğrusunun bir yanında kalan kısmı.</summary>
        public static List<Nokta> Kirp(List<Nokta> p, bool xEkseni, double k, bool kucukTaraf)
        {
            var l = new List<Nokta>(p.Count + 2);
            for (int i = 0; i < p.Count; i++)
            {
                var a = p[i];
                var b = p[(i + 1) % p.Count];
                bool ai = Icinde(a, xEkseni, k, kucukTaraf), bi = Icinde(b, xEkseni, k, kucukTaraf);
                if (ai) l.Add(a);
                if (ai != bi)
                {
                    double av = xEkseni ? a.X : a.Y, bv = xEkseni ? b.X : b.Y;
                    double t = (k - av) / (bv - av);
                    l.Add(new Nokta(a.X + (b.X - a.X) * t, a.Y + (b.Y - a.Y) * t));
                }
            }

            return l.Count >= 3 ? Temizle(l) : new List<Nokta>();
        }

        // ---------------- mesh ----------------

        /// <summary>Kutunun tam mesh'i, CSS çizim sırasıyla: dış gölgeler, zemin rengi, gradyan katmanları, iç gölgeler, kenarlık.</summary>
        public static void Uret(KutuStiliModeli s, double g, double yuk, RenkliMesh m, int izgara = 24)
        {
            m.Temizle();
            if (s == null || g <= 0 || yuk <= 0) return;
            var p = Cokgen(s.Cokgen, s.CokgenBirim, g, yuk);
            if (p.Count < 3) return;

            foreach (var gl in s.DisGolgeler) DisGolge(p, gl, m);
            if (s.ArkaRenk is Rgba r && r.A > 0) Doldur(p, r, m);
            foreach (var k in s.Gradyanlar)
            {
                if (k.Gradyan == null) continue;
                var (kx, ky, kg, kyuk) = k.Dikdortgen(g, yuk, 0, 0);
                var alan = Kirp(Kirp(Kirp(Kirp(p, true, kx, false), true, kx + kg, true), false, ky, false), false, ky + kyuk, true);
                GradyanDoldur(alan, k.Gradyan, kx, ky, kg, kyuk, m, izgara);
            }

            foreach (var gl in s.IcGolgeler) IcGolge(p, gl, m);
            if (s.KenarlikKalinligi > 0 && s.KenarlikRengi.A > 0)
                Halka(p, IceCek(p, s.KenarlikKalinligi), s.KenarlikRengi, s.KenarlikRengi, m);
        }

        public static void Doldur(List<Nokta> p, Rgba r, RenkliMesh m)
        {
            if (p.Count < 3) return;
            int bas = m.Konum.Count;
            foreach (var n in p) m.Ekle(n, r);
            for (int i = 1; i < p.Count - 1; i++)
            {
                m.Ucgen.Add(bas);
                m.Ucgen.Add(bas + i);
                m.Ucgen.Add(bas + i + 1);
            }
        }

        /// <summary>
        /// Gradyanı (ox, oy, g, yuk) dikdörtgenine göre p çokgenine doldurur. Eksen hizalı doğrusal gradyan durak
        /// konumlarında bantlara bölünür: her bantta renk doğrusal olduğundan vertex aradeğerlemesi tam sonuç verir.
        /// Açılı doğrusal ve radyal gradyan: ızgara hücreleri (yaklaşık, hücre boyu kadar).
        /// </summary>
        public static void GradyanDoldur(List<Nokta> p, Gradyan gr, double ox, double oy, double g, double yuk, RenkliMesh m, int izgara = 24)
        {
            if (gr == null || gr.Duraklar.Count == 0 || p.Count < 3 || g <= 0 || yuk <= 0) return;
            var duraklar = gr.Coz(gr.CizgiUzunlugu(g, yuk));
            Rgba RenkAl(Nokta n) => Gradyan.Renk(duraklar, gr.Parametre(n.X - ox, n.Y - oy, g, yuk));

            double aci = ((gr.Aci % 360) + 360) % 360;
            bool eksenli = gr.Tur == GradyanTuru.Dogrusal && Math.Abs(aci % 90) < 1e-9;
            if (eksenli)
            {
                bool dikey = Math.Abs(aci - 180) < 1e-9 || aci < 1e-9; // y ekseninde değişir
                bool ters = aci < 1e-9 || Math.Abs(aci - 270) < 1e-9;
                double uzunluk = dikey ? yuk : g, bas0 = dikey ? oy : ox;
                var sinirlar = new List<double> { bas0 };
                foreach (var d in duraklar)
                    if (d.Konum > 0 && d.Konum < 1)
                        sinirlar.Add(bas0 + (ters ? 1 - d.Konum : d.Konum) * uzunluk);
                sinirlar.Add(bas0 + uzunluk);
                sinirlar.Sort();
                for (int i = 0; i + 1 < sinirlar.Count; i++)
                {
                    if (sinirlar[i + 1] - sinirlar[i] <= 1e-9) continue;
                    var bant = Kirp(Kirp(p, !dikey, sinirlar[i], false), !dikey, sinirlar[i + 1], true);
                    if (bant.Count < 3) continue;
                    int bas = m.Konum.Count;
                    foreach (var n in bant) m.Ekle(n, RenkAl(n));
                    for (int k = 1; k < bant.Count - 1; k++)
                    {
                        m.Ucgen.Add(bas);
                        m.Ucgen.Add(bas + k);
                        m.Ucgen.Add(bas + k + 1);
                    }
                }

                return;
            }

            int n2 = Math.Max(2, izgara);
            for (int j = 0; j < n2; j++)
            for (int i = 0; i < n2; i++)
            {
                double x0 = ox + g * i / n2, x1 = ox + g * (i + 1) / n2, y0 = oy + yuk * j / n2, y1 = oy + yuk * (j + 1) / n2;
                var hucre = Kirp(Kirp(Kirp(Kirp(p, true, x0, false), true, x1, true), false, y0, false), false, y1, true);
                if (hucre.Count < 3) continue;
                int bas = m.Konum.Count;
                foreach (var n in hucre) m.Ekle(n, RenkAl(n));
                for (int k = 1; k < hucre.Count - 1; k++)
                {
                    m.Ucgen.Add(bas);
                    m.Ucgen.Add(bas + k);
                    m.Ucgen.Add(bas + k + 1);
                }
            }
        }

        /// <summary>Dış çokgen ile iç çokgen (aynı nokta sayısı) arasında halka; renk dıştan içe doğrusal.</summary>
        public static void Halka(List<Nokta> dis, List<Nokta> ic, Rgba disRenk, Rgba icRenk, RenkliMesh m)
        {
            int n = dis.Count;
            if (n < 3 || ic.Count != n) return;
            int bas = m.Konum.Count;
            for (int i = 0; i < n; i++)
            {
                m.Ekle(dis[i], disRenk);
                m.Ekle(ic[i], icRenk);
            }

            for (int i = 0; i < n; i++)
            {
                int a = bas + 2 * i, b = bas + 2 * ((i + 1) % n);
                m.Ucgen.Add(a);
                m.Ucgen.Add(b);
                m.Ucgen.Add(b + 1);
                m.Ucgen.Add(a);
                m.Ucgen.Add(b + 1);
                m.Ucgen.Add(a + 1);
            }
        }

        /// <summary>
        /// inset box-shadow. Bulanıklık yoksa: öteleme (x/y) kenar bandı, yayılma (spread) halka verir — jetondaki
        /// "4px 0 0 0 inset" sol şeridi ve "0 0 0 1px inset" çizgisi tam karşılanır. Bulanıklık varsa yaklaşık geçişli halka.
        /// </summary>
        public static void IcGolge(List<Nokta> p, Golge gl, RenkliMesh m)
        {
            if (gl.Renk.A <= 0) return;
            if (gl.Bulaniklik <= 0)
            {
                var (minX, minY, maxX, maxY) = Sinirlar(p);
                if (gl.X > 0) Doldur(Kirp(p, true, minX + gl.X, true), gl.Renk, m);
                if (gl.X < 0) Doldur(Kirp(p, true, maxX + gl.X, false), gl.Renk, m);
                if (gl.Y > 0) Doldur(Kirp(p, false, minY + gl.Y, true), gl.Renk, m);
                if (gl.Y < 0) Doldur(Kirp(p, false, maxY + gl.Y, false), gl.Renk, m);
                if (gl.Yayilma > 0) Halka(p, IceCek(p, gl.Yayilma), gl.Renk, gl.Renk, m);
                return;
            }

            // bulanık: kenarda %50, (yayılma + bulanıklık) içeride 0
            var kenar = gl.Renk.AlfaIle(gl.Renk.A * YaklasikBulanikKenarAlfasi);
            if (gl.Yayilma > 0) Halka(p, IceCek(p, gl.Yayilma), gl.Renk, gl.Renk, m);
            var bas = IceCek(p, gl.Yayilma);
            Halka(bas, IceCek(p, gl.Yayilma + gl.Bulaniklik), kenar, gl.Renk.AlfaIle(0), m);
        }

        /// <summary>Dış box-shadow: ötelenmiş + yayılmış çokgen; bulanıklık yaklaşık geçişli halkalarla.</summary>
        public static void DisGolge(List<Nokta> p, Golge gl, RenkliMesh m)
        {
            if (gl.Renk.A <= 0) return;
            var kayik = new List<Nokta>(p.Count);
            foreach (var n in p) kayik.Add(new Nokta(n.X + gl.X, n.Y + gl.Y));
            var sekil = IceCek(kayik, -gl.Yayilma);
            if (gl.Bulaniklik <= 0)
            {
                // CSS: dış gölge kutunun altında kalan kısımda görünmez; yalnız halka (kenarlık gibi) — ötelemesiz yayılma
                if (gl.X == 0 && gl.Y == 0) Halka(sekil, p, gl.Renk, gl.Renk, m);
                else Doldur(sekil, gl.Renk, m);
                return;
            }

            double b = gl.Bulaniklik;
            var kenar = gl.Renk.AlfaIle(gl.Renk.A * YaklasikBulanikKenarAlfasi);
            var cekirdek = IceCek(sekil, b);
            if (Alan(cekirdek) * Alan(sekil) > 0) // çekirdek ters dönmediyse (kutu bulanıklıktan büyük)
            {
                Doldur(cekirdek, gl.Renk, m);
                Halka(cekirdek, sekil, gl.Renk, kenar, m);
            }
            else Doldur(sekil, kenar, m);

            Halka(IceCek(sekil, -b), sekil, gl.Renk.AlfaIle(0), kenar, m);
        }

        public static (double minX, double minY, double maxX, double maxY) Sinirlar(List<Nokta> p)
        {
            double a = double.MaxValue, b = double.MaxValue, c = double.MinValue, d = double.MinValue;
            foreach (var n in p)
            {
                a = Math.Min(a, n.X);
                b = Math.Min(b, n.Y);
                c = Math.Max(c, n.X);
                d = Math.Max(d, n.Y);
            }

            return (a, b, c, d);
        }

        // ---------------- yardımcılar ----------------

        static bool Icinde(Nokta n, bool xEkseni, double k, bool kucukTaraf)
        {
            double v = xEkseni ? n.X : n.Y;
            return kucukTaraf ? v <= k + 1e-9 : v >= k - 1e-9;
        }

        static Nokta IcNormal(Nokta a, Nokta b, double yon)
        {
            double dx = b.X - a.X, dy = b.Y - a.Y;
            double u = Math.Sqrt(dx * dx + dy * dy);
            if (u < 1e-12) return new Nokta(0, 0);
            return new Nokta(-dy / u * yon, dx / u * yon);
        }

        static double Capraz(Nokta a, Nokta b, Nokta c) => (b.X - a.X) * (c.Y - b.Y) - (b.Y - a.Y) * (c.X - b.X);

        static double Uzaklik(Nokta a, Nokta b) => Math.Sqrt((a.X - b.X) * (a.X - b.X) + (a.Y - b.Y) * (a.Y - b.Y));
    }
}
