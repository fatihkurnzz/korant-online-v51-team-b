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

        public static bool Anlati(string bolum) => bolum!=null &&
            (bolum.StartsWith("bolum:",StringComparison.Ordinal) || bolum.StartsWith("ani:",StringComparison.Ordinal)
            || bolum.StartsWith("destanSon:",StringComparison.Ordinal));

        public static bool Destan(string bolum) => Anlati(bolum) || bolum=="destan" ||
            (bolum!=null && bolum.StartsWith("bilmece:",StringComparison.Ordinal));

        public static int Kapasite(string bolum,int liste) =>
            Anlati(bolum) ? 1 :
            bolum=="canta" || bolum=="anvil" ? Canta.Kapasite :
            ProfilPortresi.Kartlar(bolum) ? ProfilPortresi.Adet(bolum) : liste;

        // Aynı görev kimliği birden fazla dönemde geçebilir. Yalnız açılan panoyu tara.
        public static int GorevSayfasi(string bolum,string id,int adet,int uzunluk,Func<int,string> kimlik)
        {
            if(string.IsNullOrEmpty(id) || !(bolum is "quests" or "weekly" or "monthly")) return -1;
            for(int i=0;i<uzunluk;i++)
                if(kimlik(i)==id) return Sayfa(bolum,i,adet);
            return -1;
        }

        // Reddedilen yazı yeniden düzeltilebilir. Sohbet reddi kendi kanalında kalır.
        // Klan adı yalnız ad yazısından gelen ve adla ilgili retlerde geri açılır.
        public static bool TaslakKorunur(string tur,string kod,string bolum,bool yazidan) =>
            tur=="chat.send" ? bolum!=null && bolum.StartsWith("sohbet:",StringComparison.Ordinal) :
            yazidan && tur=="clan.create" && kod is "bad-name" or "name-taken";

        public static int Sayfa(string bolum,int ilk,int liste) => ilk/Kapasite(bolum,liste);
        public static int SonSayfa(int uzunluk,int adet) => Math.Max(0,(uzunluk-1)/adet);
    }
}
