using System;

namespace Korant.Motor
{
    // Genel listede başlıkla bildirim arasındaki alan. Özel kartlar kendi yerleşimini kullanır.
    public static class DefterDuzeni
    {
        public const int EnCok=5;
        public const float TusEn=.268f;
        public static int Adet(float guvenliBoy) =>
            guvenliBoy*Canta.Panel(0,guvenliBoy).boy*.115f>=44 ? EnCok : 4;

        public static (float y,float h) Satir(int i,int adet) =>
            adet==EnCok ? (.714f-.122f*i,.115f) : (.681f-.152f*i,.148f);

        public static int Kapasite(string bolum,int liste) =>
            bolum=="canta" || bolum=="anvil" ? Canta.Kapasite :
            ProfilPortresi.Kartlar(bolum) ? ProfilPortresi.Adet(bolum) : liste;

        public static int Sayfa(string bolum,int ilk,int liste) => ilk/Kapasite(bolum,liste);
        public static int SonSayfa(int uzunluk,int adet) => Math.Max(0,(uzunluk-1)/adet);
    }
}
