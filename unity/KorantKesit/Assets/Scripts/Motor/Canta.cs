using System;

namespace Korant.Motor
{
    public static class Canta
    {
        public const int Kapasite = 15;
        public const int AyrintiSatir = 5;
        public const float AlanEn=.92f, AlanBoy=.59f, YuvaEn=.105f, YuvaBoy=.32f;
        public const float IslemBoy=.26f, GezintiBoy=.15f, GeriEn=.095f;

        // Ölçüler güvenli alanın oranıdır. Dar ekranda yalnız gereken yönde büyüt.
        public static (float en,float boy) Panel(float en,float boy)
        {
            float oran(float piksel,float hedef,float normal) =>
                piksel>0 ? Math.Min(1f,Math.Max(normal,hedef/piksel)) : normal;
            return (oran(en,500,.70f),oran(boy,302,.85f));
        }

        public static int SonAyrintiSayfasi(int adet) => Math.Max(0, (adet - 1) / AyrintiSatir);
        public static int SonSayfa(int adet) => Math.Max(0, (adet - 1) / Kapasite);

        // Örste sayfa değişmişse çantaya dönerken seçili eşyanın yeni konumunu bul.
        public static int EsyaSayfasi(int adet,int onceki,int id,Func<int,int> kimlik)
        {
            if (id > 0)
                for (int i = 0; i < adet; i++)
                    if (kimlik(i) == id) return i / Kapasite;
            return Math.Max(0, Math.Min(onceki, SonSayfa(adet)));
        }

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

    [Serializable]
    public sealed class EkipmanYuvasi
    {
        public string ad,ozet,komut;
        public bool secili,bos;
    }

    [Serializable]
    public sealed class KusanmaPlani
    {
        public int id;
        public string engel;
        public bool dogrudan;
        public EkipmanYuvasi[] yuvalar;
        public int Onerilen => yuvalar == null ? -1 : Array.FindIndex(yuvalar, y=>y.secili);
    }

    [Serializable]
    public sealed class OrsDenemesi
    {
        public bool muska, koz;
        public string olasilik, komut;
    }

    [Serializable]
    public sealed class OrsTeklifi
    {
        public int muska, koz;
        public string eksik, ozet;
        public OrsDenemesi[] denemeler;

        public OrsDenemesi Bul(bool muskaSecili, bool kozSecili) =>
            denemeler == null ? null : Array.Find(denemeler, d =>
                d.muska == muskaSecili && d.koz == kozSecili);

        public bool Onaylanabilir => string.IsNullOrEmpty(eksik) && Bul(false,false) != null;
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
