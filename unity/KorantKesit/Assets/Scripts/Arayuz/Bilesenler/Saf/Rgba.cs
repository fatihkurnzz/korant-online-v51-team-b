using System;
using System.Globalization;

namespace Korant.Arayuz.Bilesenler
{
    /// <summary>sRGB (gama uzayı) renk, bileşenler 0..1. Motor bağımsız; Unity Color'a Bilesenler katmanında çevrilir.</summary>
    public readonly struct Rgba : IEquatable<Rgba>
    {
        public readonly double R, G, B, A;

        public Rgba(double r, double g, double b, double a = 1)
        {
            R = r;
            G = g;
            B = b;
            A = a;
        }

        public static readonly Rgba Beyaz = new Rgba(1, 1, 1);
        public static readonly Rgba Siyah = new Rgba(0, 0, 0);
        public static readonly Rgba Saydam = new Rgba(0, 0, 0, 0);

        public static Rgba Bayt(double r, double g, double b, double a = 1) => new Rgba(r / 255.0, g / 255.0, b / 255.0, a);

        public Rgba AlfaIle(double a) => new Rgba(R, G, B, a);

        public static Rgba Ara(Rgba x, Rgba y, double t) =>
            new Rgba(x.R + (y.R - x.R) * t, x.G + (y.G - x.G) * t, x.B + (y.B - x.B) * t, x.A + (y.A - x.A) * t);

        public string Hex()
        {
            int K(double v) => (int)Math.Round(Math.Max(0, Math.Min(1, v)) * 255);
            return A >= 1
                ? string.Format(CultureInfo.InvariantCulture, "#{0:x2}{1:x2}{2:x2}", K(R), K(G), K(B))
                : string.Format(CultureInfo.InvariantCulture, "#{0:x2}{1:x2}{2:x2}{3:x2}", K(R), K(G), K(B), K(A));
        }

        public bool Equals(Rgba o) => R == o.R && G == o.G && B == o.B && A == o.A;
        public override bool Equals(object obj) => obj is Rgba o && Equals(o);
        public override int GetHashCode() => (R, G, B, A).GetHashCode();
        public override string ToString() => Hex();

        public bool Yakin(Rgba o, double tolerans = 1.0 / 512) =>
            Math.Abs(R - o.R) <= tolerans && Math.Abs(G - o.G) <= tolerans && Math.Abs(B - o.B) <= tolerans && Math.Abs(A - o.A) <= tolerans;
    }

    /// <summary>
    /// CSS filter: grayscale(a) brightness(b) — Filter Effects Level 1 matris tanımı (luminans katsayıları 0.2126/0.7152/0.0722),
    /// sırayla gri ton sonra parlaklık, sRGB değerleri üzerinde (tarayıcının kısa filtre işlevleri gibi).
    /// Aynı formül Korant/UI-Standart shader'ında (Bilesenler/Shader) GPU'da uygulanır; burada TMP metin rengi ve testler için.
    /// </summary>
    public static class CssFiltresi
    {
        public const double LumR = 0.2126, LumG = 0.7152, LumB = 0.0722;

        public static Rgba Uygula(Rgba c, double griTon, double parlaklik)
        {
            double s = 1 - Sinirla(griTon);
            double r = (LumR + (1 - LumR) * s) * c.R + (LumG - LumG * s) * c.G + (LumB - LumB * s) * c.B;
            double g = (LumR - LumR * s) * c.R + (LumG + (1 - LumG) * s) * c.G + (LumB - LumB * s) * c.B;
            double b = (LumR - LumR * s) * c.R + (LumG - LumG * s) * c.G + (LumB + (1 - LumB) * s) * c.B;
            return new Rgba(Sinirla(r * parlaklik), Sinirla(g * parlaklik), Sinirla(b * parlaklik), c.A);
        }

        public static bool Etkisiz(double griTon, double parlaklik) => griTon <= 0 && Math.Abs(parlaklik - 1) < 1e-9;

        static double Sinirla(double v) => v < 0 ? 0 : v > 1 ? 1 : v;
    }
}
