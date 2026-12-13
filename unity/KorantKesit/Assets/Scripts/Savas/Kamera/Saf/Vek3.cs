using System;

namespace Korant.Savas.Kamera
{
    /// <summary>UnityEngine'siz 3B vektör (Unity eksenleri: sol el, y yukarı, z ileri).</summary>
    public readonly struct Vek3
    {
        public readonly float X, Y, Z;

        public Vek3(float x, float y, float z)
        {
            X = x;
            Y = y;
            Z = z;
        }

        public static readonly Vek3 Sifir = new Vek3(0f, 0f, 0f);
        public static readonly Vek3 Yukari = new Vek3(0f, 1f, 0f);

        public static Vek3 operator +(Vek3 a, Vek3 b) => new Vek3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
        public static Vek3 operator -(Vek3 a, Vek3 b) => new Vek3(a.X - b.X, a.Y - b.Y, a.Z - b.Z);
        public static Vek3 operator -(Vek3 a) => new Vek3(-a.X, -a.Y, -a.Z);
        public static Vek3 operator *(Vek3 a, float s) => new Vek3(a.X * s, a.Y * s, a.Z * s);
        public static Vek3 operator *(float s, Vek3 a) => new Vek3(a.X * s, a.Y * s, a.Z * s);

        public static float Nokta(Vek3 a, Vek3 b) => a.X * b.X + a.Y * b.Y + a.Z * b.Z;

        /// <summary>Unity'nin Vector3.Cross'u ile aynı (Cross(up, forward) = right).</summary>
        public static Vek3 Capraz(Vek3 a, Vek3 b) => new Vek3(a.Y * b.Z - a.Z * b.Y, a.Z * b.X - a.X * b.Z, a.X * b.Y - a.Y * b.X);

        public float Uzunluk => (float)Math.Sqrt(X * X + Y * Y + Z * Z);

        public Vek3 Birim
        {
            get
            {
                float u = Uzunluk;
                return u > 1e-6f ? this * (1f / u) : Sifir;
            }
        }

        public static Vek3 Ara(Vek3 a, Vek3 b, float t) => new Vek3(a.X + (b.X - a.X) * t, a.Y + (b.Y - a.Y) * t, a.Z + (b.Z - a.Z) * t);

        /// <summary>Y ekseni çevresinde döndürür (derece; Unity'deki Quaternion.Euler(0, a, 0) * v ile aynı yön).</summary>
        public Vek3 YDondur(float derece)
        {
            double r = derece * Math.PI / 180.0;
            float c = (float)Math.Cos(r), s = (float)Math.Sin(r);
            return new Vek3(X * c + Z * s, Y, -X * s + Z * c);
        }

        public override string ToString() => $"({X:0.###}, {Y:0.###}, {Z:0.###})";
    }
}
