using System;

namespace Korant.Arayuz
{
    /// <summary>Tuvalin o anki yerleşim durumu (mantıksal birimle). Kisa/Dar/CokDar web sınıflarıyla aynı anlamdadır.</summary>
    public readonly struct YerlesimDurumu : IEquatable<YerlesimDurumu>
    {
        public readonly ProfilTuru Profil;
        public readonly float Genislik;
        public readonly float Yukseklik;
        public readonly float SerbestYukseklik;
        /// <summary>web .short</summary>
        public readonly bool Kisa;
        /// <summary>web .narrow</summary>
        public readonly bool Dar;
        /// <summary>web .tiny</summary>
        public readonly bool CokDar;

        public YerlesimDurumu(ProfilTuru profil, float genislik, float yukseklik, float serbestYukseklik, bool kisa, bool dar, bool cokDar)
        {
            Profil = profil;
            Genislik = genislik;
            Yukseklik = yukseklik;
            SerbestYukseklik = serbestYukseklik;
            Kisa = kisa;
            Dar = dar;
            CokDar = cokDar;
        }

        public float Oran => Yukseklik > 0 ? Genislik / Yukseklik : 0f;

        /// <summary>Yalnız profil ve bayraklar karşılaştırılır (ölçüdeki küçük oynamalar olay üretmesin).</summary>
        public bool AyniSinif(in YerlesimDurumu o) => Profil == o.Profil && Kisa == o.Kisa && Dar == o.Dar && CokDar == o.CokDar;

        public bool Equals(YerlesimDurumu o) => AyniSinif(o) && Genislik.Equals(o.Genislik) && Yukseklik.Equals(o.Yukseklik) && SerbestYukseklik.Equals(o.SerbestYukseklik);

        public override bool Equals(object obj) => obj is YerlesimDurumu o && Equals(o);

        public override int GetHashCode()
        {
            unchecked
            {
                int h = (int)Profil;
                h = h * 397 ^ Genislik.GetHashCode();
                h = h * 397 ^ Yukseklik.GetHashCode();
                h = h * 397 ^ SerbestYukseklik.GetHashCode();
                return h;
            }
        }

        public override string ToString() => Profil + " " + Genislik + "x" + Yukseklik + (Kisa ? " kisa" : "") + (Dar ? " dar" : "") + (CokDar ? " cokdar" : "");
    }
}
