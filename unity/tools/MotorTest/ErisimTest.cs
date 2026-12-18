using System;
using System.Collections.Generic;
using Korant.Motor;

static class ErisimTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Erişilebilirlik · "+neden);
    }

    static void SesVeEfekt()
    {
        float[] stereo={1,0,0,-1,.75f,.75f,1,-1,.25f};
        TekKanal.Karistir(stereo,2);
        float[] beklenen={.5f,.5f,-.5f,-.5f,.75f,.75f,0,0,.25f};
        Bekle(stereo.AsSpan().SequenceEqual(beklenen),"Sol, sağ, merkez, ters faz ve yarım örnek");
        TekKanal.Karistir(stereo,1);
        TekKanal.Karistir(stereo,0);
        TekKanal.Karistir(stereo,int.MaxValue);
        TekKanal.Karistir(null,2);
        Bekle(stereo.AsSpan().SequenceEqual(beklenen),"Tek kanal ve eksik veri korunmalı");
        foreach(int kanal in new[]{2,4,6,8})
        {
            var veri=new float[kanal*1024];
            for(int i=0;i<1024;i++) veri[i*kanal+i%kanal]=(i%2==0?1f:-1f);
            TekKanal.Karistir(veri,kanal);
            for(int i=0;i<veri.Length;i++)
                Bekle(veri[i]==(i/kanal%2==0?1f:-1f)/kanal,"Tek kulakta kayıp");
            long once=GC.GetAllocatedBytesForCurrentThread();
            for(int i=0;i<100;i++) TekKanal.Karistir(veri,kanal);
            long sonra=GC.GetAllocatedBytesForCurrentThread();
            Bekle(once==sonra,"Ses döngüsünde bellek ayrıldı");
        }
        var secimler=new[]{ErisimSecimi.Mono,ErisimSecimi.Hareket,ErisimSecimi.Parlama,ErisimSecimi.Isima,
            ErisimSecimi.Takip,ErisimSecimi.Sarsinti};
        var kilit=new YerelSavas(1,"{}",Array.Empty<KayitliHamle>(),false,"live"){HamleSaniyesi=15};
        for(int bits=0;bits<64;bits++)
        {
            var ayar=new ErisimAyarlari((_,v)=>v);
            for(int j=0;j<secimler.Length;j++) if((bits&(1<<j))!=0) ayar.Degistir(secimler[j]);
            var d=new Dictionary<string,int>();
            ayar.Yaz((k,v)=>d[k]=v);
            ayar=new ErisimAyarlari((k,v)=>d[k]);
            Bekle(ayar.TekKanal==((bits&1)!=0) && ayar.HareketAz==((bits&2)!=0),"Ses ve hareket");
            Bekle(ayar.ParlamaAcik==((bits&4)==0) && ayar.Parlaklik(2f)==((bits&4)==0?2f:.65f) &&
                ayar.Parlaklik(.5f)==.5f,"Parlama sınırı");
            Bekle(!ayar.IsimaEtkin(false) && ayar.IsimaEtkin(true)==((bits&8)==0),"Kalite sınırı");
            Bekle(ayar.TakipEtkin==((bits&18)==0) && ayar.SarsintiEtkin==((bits&34)==0),"Kamera");
            Bekle(ayar.ParcacikAdedi(0)==0 && ayar.ParcacikAdedi(1)==1 &&
                ayar.ParcacikAdedi(11)==(ayar.HareketAz?4:11),"Parçacık sayısı");
            Bekle(kilit.HamleSuresi(ayar.UzunSure)==15 && kilit.OynatmaHizi(ayar.Hiz)==1f,"Canlı süre ve hız");
            if(ayar.HareketAz) ayar.Degistir(ErisimSecimi.Hareket);
            Bekle(ayar.TakipEtkin==((bits&16)==0) && ayar.SarsintiEtkin==((bits&32)==0),"Kamera seçimi korunmadı");
            ayar.Degistir(ErisimSecimi.Sure);
            ayar.Sifirla(true);
            Bekle(ayar.UzunSure && !ayar.HareketAz && !ayar.TekKanal && ayar.ParlamaAcik && ayar.IsimaAcik,"Efekt sıfırlama");
            ayar.Degistir(ErisimSecimi.Mono);
            ayar.Sifirla(false);
            Bekle(!ayar.UzunSure && ayar.TekKanal && ayar.SarsintiEtkin && ayar.TakipEtkin,"Genel sıfırlama");
        }
        Console.WriteLine("Tek kanal · 2, 4, 6 ve 8 kanal, 400 blokta ek bellek yok. 64 tercih birleşimi ve kamera geri dönüşü geçti.");
    }

    public static void Sina()
    {
        SesVeEfekt();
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
        Console.WriteLine("Erişilebilirlik · on tercih, eski ayarlar, bağımsız sıfırlama, dört hız, on kilitli kip ve hamle sınırı GEÇTİ");
    }
}
