using System;
using System.Collections.Generic;
using Korant.Motor;

static class OkumaTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Okuma · "+neden);
    }
    public static void Sina()
    {
        var depo=new Dictionary<string,int>{{"dd_speed",3},{"korant.ses.master",28},{YerelSavas.UzunSureAnahtari,1}};
        int Oku(string k,int d)=>depo.TryGetValue(k,out var v)?v:d;
        void Yaz(string k,int v)=>depo[k]=v;
        var a=new OkumaAyarlari();
        a.Oku(Oku);
        Bekle(a.Yuzde==100 && !a.YuksekKontrast && a.Cizgi(1)==0,"Varsayılan ayarlar");
        for(int i=0;i<3;i++)
        {
            for(int j=0;j<2;j++)
            {
                for(int k=0;k<2;k++)
                {
                    a.Yaz(Yaz);
                    var b=new OkumaAyarlari();
                    b.Oku(Oku);
                    Bekle(b.Boyut==i && b.BoyutAdi==a.BoyutAdi && b.YuksekKontrast==(j==1) && b.RenkIsaretleri==(k==1),"Geri yükleme");
                    Bekle(b.Punto(24)==new[]{24,27,30}[i] && b.Punto(25)==new[]{25,28,31}[i],"Yazı boyutu");
                    for(int g=-1;g<=3;g++) Bekle(b.Cizgi(g)==(k==1 && g>=0 && g<=2?g+1:0),"Derece");
                    Bekle(b.Deger("126",true,true)==(k==1?"! 126":"126") &&
                        b.Deger("+21",false,true)==(k==1?"* +21":"+21") && b.Deger("-9",false,false)=="-9" &&
                        b.Deger(null,true,true)=="" && b.Deger("",false,true)=="","Örs karşılaştırması");
                    a.IsaretDegistir();
                }
                a.KontrastDegistir();
            }
            a.BoyutDegistir();
        }
        Bekle(a.Punto(24)==24,"Döngüde punto kayması");
        for(int i=0;i<=255;i++) Bekle(OkumaAyarlari.Parlat((byte)i)>=190,"Açık metin");
        for(int i=1;i<=65000;i++)
            Bekle((1+OkumaAyarlari.GolgeSayisi(i))*i<=65000,"Gölge köşe sınırı");
        a.Sifirla();
        a.Yaz(Yaz);
        Bekle(depo["dd_speed"]==3 && depo["korant.ses.master"]==28 && depo[YerelSavas.UzunSureAnahtari]==1,"Diğer tercihler");
        a.Oku((_,d)=>-5);
        Bekle(!a.YuksekKontrast && !a.RenkIsaretleri && a.Boyut==0,"Geçersiz tercihler");
        Console.WriteLine("Okuma · 12 tercih düzeni, boyut, derece, güçlendirme, gölge ve bağımsız sıfırlama GEÇTİ");
    }
}
