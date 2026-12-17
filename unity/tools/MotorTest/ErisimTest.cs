using System;
using System.Collections.Generic;
using Korant.Motor;

static class ErisimTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Erişilebilirlik · "+neden);
    }

    public static void Sina()
    {
        var pref=new Dictionary<string,int>{{"dd_autopot",0},{"ses",43}};
        ErisimAyarlari Oku()=>new ErisimAyarlari((k,d)=>pref.TryGetValue(k,out var v)?v:d);
        void Yaz(ErisimAyarlari ayar)=>ayar.Yaz((k,v)=>pref[k]=v);
        var ilk=Oku();
        Bekle(ilk.Hiz==1 && ilk.Sarsilsin && ilk.TakipEt && !ilk.UzunSure && ilk.CubukOrani==1 && ilk.YatayYon==0,"Varsayılanlar");
        pref["dd_speed"]=3;
        pref[YerelSavas.UzunSureAnahtari]=1;
        var a=Oku();
        Bekle(a.Hiz==3 && a.UzunSure && ErisimAyarlari.SonrakiHiz(3,a.YavasBasla)==1,"Önceki kayıt");
        Bekle(Enum.GetValues(typeof(ErisimSecimi)).Length==ErisimAyarlari.Adet,"Eksik düğme");
        for(int i=0;i<ErisimAyarlari.Adet;i++)
        {
            var s=(ErisimSecimi)i;
            string eski=a.Deger(s);
            a.Degistir(s);
            Yaz(a);
            a=Oku();
            Bekle(!string.IsNullOrEmpty(ErisimAyarlari.Ad(s)) && a.Deger(s)!=eski,"Kalıcı seçim "+s);
        }
        Bekle(a.YavasBasla && a.Hiz==.7f && a.YatayYon==1 && !a.UzunSure && !a.Sarsilsin && !a.TakipEt && a.CubukOrani==1.35f,"Çubuk ve hareket");
        Bekle(pref["dd_autopot"]==0 && pref["ses"]==43 && pref[YerelSavas.UzunSureAnahtari]==0,"İksir, ses ve canlı süre");
        foreach(int yon in new[]{2,0})
        {
            a.Degistir(ErisimSecimi.Yon);
            Yaz(a);
            a=Oku();
            Bekle(a.YatayYon==yon,"Yön");
        }
        foreach(float beklenen in new[]{1f,2f,3f,.7f})
        {
            Bekle(ErisimAyarlari.SonrakiHiz(a.Hiz,true)==beklenen,"Savaş tuşu");
            a.Degistir(ErisimSecimi.Hiz);
            Yaz(a);
            a=Oku();
            Bekle(a.Hiz==beklenen,"Hız kalıcılığı");
        }
        YerelSavas Kayit(string kip,bool muhur=false)=>new YerelSavas(1,"{}",Array.Empty<KayitliHamle>(),muhur,kip);
        foreach(string k in new[]{"arena","live","banner","siege","feud","duel","pk","anit","coop","seal"})
        {
            var kilit=Kayit(k,k=="seal");
            foreach(float hiz in new[]{.7f,1f,2f,3f})
                Bekle(!kilit.HizSerbest && kilit.OynatmaHizi(hiz)==1,"Sabit hız "+k);
        }
        var destan=Kayit("destan");
        foreach(float hiz in new[]{.7f,1f,2f,3f})
            Bekle(destan.OynatmaHizi(hiz)==hiz,"Serbest hız");
        foreach(float hiz in new[]{0f,-1f,float.NaN,float.PositiveInfinity,1.5f,4f})
            Bekle(destan.OynatmaHizi(hiz)==1,"Geçersiz hız");
        var canli=Kayit("live");
        canli.HamleSaniyesi=15;
        var saat=new CanliHamleSaati();
        saat.Ac(1000,canli.HamleSuresi(a.UzunSure));
        a.Degistir(ErisimSecimi.Sure);
        Yaz(a);
        Bekle(saat.Doldu(16000),"Mevcut hamle uzamamalı");
        saat.Ac(16000,canli.HamleSuresi(Oku().UzunSure));
        Bekle(!saat.Doldu(45999) && saat.Doldu(46000),"Sonraki hamlede iki kat süre");
        Yaz(ilk);
        Bekle(Oku().Hiz==1 && !Oku().YavasBasla && pref["dd_autopot"]==0 && pref["ses"]==43,"Bağımsız sıfırlama");
        foreach(string anahtar in new List<string>(pref.Keys)) pref[anahtar]=99;
        Bekle(Oku().YatayYon==0 && Oku().Hiz==1 && !Oku().BuyukCubuk && !Oku().UzunSure,"Bozuk tercihler");
        Console.WriteLine("Erişilebilirlik · altı tercih, eski ayarlar, bağımsız sıfırlama, dört hız, on kilitli kip ve hamle sınırı GEÇTİ");
    }
}
