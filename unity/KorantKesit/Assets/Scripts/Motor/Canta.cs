using System;

namespace Korant.Motor
{
    public static class Canta
    {
        public const int Kapasite = 15;
        public static int SonSayfa(int adet) => Math.Max(0, (adet - 1) / Kapasite);

        // Aynı tabanın farklı örnekleri aynı simgeyi taşır. Seçim yalnız örnek kimliğidir.
        public static int Secim(int adet, int sayfa, int id, Func<int,int> kimlik)
        {
            int ilk = sayfa * Kapasite;
            if (sayfa < 0 || ilk >= adet) return -1;
            for (int i = ilk; i < Math.Min(adet, ilk + Kapasite); i++)
                if (kimlik(i) == id) return i - ilk;
            return 0;
        }
    }

    // Ana UI iş parçacığında, asenkron gönderimden önce onayı tüket.
    public sealed class TekOnay<T> where T : class
    {
        T istek;
        public bool Bekliyor => istek != null;
        public void Ac(T secim) => istek = secim;
        public void Vazgec() => istek = null;
        public T Al()
        {
            var secim = istek;
            Vazgec();
            return secim;
        }
    }
}
