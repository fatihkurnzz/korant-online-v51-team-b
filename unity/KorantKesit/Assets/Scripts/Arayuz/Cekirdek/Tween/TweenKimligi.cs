using System;

namespace Korant.Arayuz
{
    /// <summary>Çalışan bir tween'in kimliği (yuva + sürüm). Tween bittikten sonra eski kimlik hiçbir kayda dokunmaz.</summary>
    public readonly struct TweenKimligi : IEquatable<TweenKimligi>
    {
        public static readonly TweenKimligi Yok = new TweenKimligi(-1, 0);

        public readonly int Yuva;
        public readonly int Surum;

        public TweenKimligi(int yuva, int surum)
        {
            Yuva = yuva;
            Surum = surum;
        }

        public bool GecerliMi => Yuva >= 0;
        public bool Equals(TweenKimligi o) => Yuva == o.Yuva && Surum == o.Surum;
        public override bool Equals(object obj) => obj is TweenKimligi o && Equals(o);
        public override int GetHashCode() => unchecked(Yuva * 397 ^ Surum);
    }
}
