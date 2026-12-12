using System;

namespace Korant.Arayuz
{
    /// <summary>Sanal listede çizilen öğe aralığı: [Ilk, Son) — Son dahil değildir.</summary>
    public readonly struct GorunurAralik : IEquatable<GorunurAralik>
    {
        public static readonly GorunurAralik Bos = new GorunurAralik(0, 0);

        public readonly int Ilk;
        public readonly int Son;

        public GorunurAralik(int ilk, int son)
        {
            Ilk = ilk;
            Son = son < ilk ? ilk : son;
        }

        public int Sayi => Son - Ilk;
        public bool BosMu => Son <= Ilk;
        public bool Iceriyor(int indeks) => indeks >= Ilk && indeks < Son;

        public bool Equals(GorunurAralik o) => Ilk == o.Ilk && Son == o.Son;
        public override bool Equals(object obj) => obj is GorunurAralik o && Equals(o);
        public override int GetHashCode() => unchecked(Ilk * 397 ^ Son);
        public static bool operator ==(GorunurAralik a, GorunurAralik b) => a.Equals(b);
        public static bool operator !=(GorunurAralik a, GorunurAralik b) => !a.Equals(b);
        public override string ToString() => "[" + Ilk + ", " + Son + ")";
    }
}
