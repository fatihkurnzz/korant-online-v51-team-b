using System;
using Korant.Motor;

static class HaritaTest
{
    static void Kontrol(bool ok)
    {
        if(!ok) throw new Exception("Harita erişimi veya levha yerleşimi hatalı");
    }
    static void Sayfalar()
    {
        foreach(var (w,h) in new[]{(500,300),(568,320),(667,375),(840,330),(780,384),(960,723),(2200,990)})
        {
            var panel=Canta.Panel(w,h);
            int adet=DefterDuzeni.Adet(h);
            Kontrol(adet==(h<450?4:5));
            float ust=.83f;
            for(int i=0;i<adet;i++)
            {
                var a=DefterDuzeni.Satir(i,adet);
                Kontrol(a.h*panel.boy*h>=44 && DefterDuzeni.TusEn*panel.en*w>=44 &&
                    a.y>=.223f && a.y+a.h<=ust);
                ust=a.y;
            }
        }
        for(int h=300;h<=1200;h++)
        {
            int adet=DefterDuzeni.Adet(h);
            Kontrol(DefterDuzeni.Satir(0,adet).h*Canta.Panel(500,h).boy*h>=44);
        }
        foreach(string k in new[]{"nobet","posta","sefer","anvil","canta","ekipman","portre"})
        foreach(int once in new[]{4,5})
        foreach(int uzunluk in new[]{0,1,4,5,6,8,9,15,16,120,702})
        {
            int n=DefterDuzeni.Kapasite(k,once);
            int yeni=DefterDuzeni.Kapasite(k,9-once);
            if(k=="anvil" || k=="canta") Kontrol(n==15 && n==yeni);
            if(ProfilPortresi.Kartlar(k)) Kontrol(n==yeni && n==ProfilPortresi.Adet(k));
            int say=0;
            for(int s=0;s<=DefterDuzeni.SonSayfa(uzunluk,n);s++)
            {
                int ilk=s*n;
                int don=DefterDuzeni.Sayfa(k,ilk,9-once);
                Kontrol(don*yeni<=ilk && ilk<(don+1)*yeni && don<=DefterDuzeni.SonSayfa(uzunluk,yeni));
                for(int i=0;i<n && ilk+i<uzunluk;i++) Kontrol(ilk+i==say++);
            }
            Kontrol(say==uzunluk);
        }
        Console.WriteLine("T07/T34 · 901 yükseklik, 4/5 satır, 44 px, 7 menüde sayfalama ve ilk kayda dönüş GEÇTİ");
    }

    static void SehirKisayollari()
    {
        for(int halk=0;halk<2;halk++)
        for(int i=0;i<12;i++)
        {
            var k=SehirMenusu.Kesim(halk,i);
            int ust=328-k.y-k.h;
            Kontrol(k.x*2+k.w==104+208*(i%6) && ust*2+k.h==82+328*halk+(i<6?0:164));
            Kontrol(i<6 ? k.w==104 && k.h==82 : k.w==40 && k.h==40);
        }
        for(int i=0;i<6;i++)
        {
            var a=SehirMenusu.Tus(i);
            Kontrol(a.x>=.035f && a.y>=.223f && a.x+a.w<=.965f && a.y+a.h<=.83f);
            Kontrol(a.w*500*.70f>=44 && a.h*300*.85f>=44);
            for(int j=0;j<i;j++)
            {
                var b=SehirMenusu.Tus(j);
                Kontrol(a.x+a.w<=b.x || b.x+b.w<=a.x || a.y+a.h<=b.y || b.y+b.h<=a.y);
            }
        }
        var hedef=new[]{"karakterSec","sosyal","skills","sesAyarlari","unvan","posta"};
        int[] satir=new int[6];
        Kontrol(SehirMenusu.Sirala(6,i=>hedef[i],satir));
        for(int i=0;i<6;i++) Kontrol(satir[i]==5-i);
        Kontrol(!SehirMenusu.Sirala(5,i=>hedef[i],satir) && !SehirMenusu.Sirala(7,i=>hedef[i],satir));
        Kontrol(!SehirMenusu.Sirala(6,i=>i==5?"yeni":hedef[i],satir));
        Kontrol(!SehirMenusu.Sirala(6,i=>i==5?"unvan":hedef[i],satir));
        Console.WriteLine("T37 · 24 atlas hücresi, 6 şehir düğmesi, 44 px, sıralama ve listeye dönüş GEÇTİ");
    }

    static void Tercihler()
    {
        var kayit=new System.Collections.Generic.Dictionary<string,int>{{"ses",37}};
        int Oku(string k,int ilk)=>kayit.TryGetValue(k,out int v)?v:ilk;
        var a=new YerlesimAyarlari();
        a.Oku(Oku);
        Kontrol(a.Yon==MenuYonu.Orta && !a.SohbetGizli);
        foreach(MenuYonu yon in Enum.GetValues<MenuYonu>())
        foreach(bool gizli in new[]{false,true})
        {
            a.YonSec(yon);
            a.SohbetGizle(gizli);
            a.Yaz((k,v)=>kayit[k]=v);
            var b=new YerlesimAyarlari();
            b.Oku(Oku);
            Kontrol(b.Yon==yon && b.SohbetGizli==gizli && kayit.Count==3 && kayit["ses"]==37);
            var s=b.Serit(1440,720);
            Kontrol(Math.Abs(s.Baslangic-(yon==MenuYonu.Sol?.162f:yon==MenuYonu.Sag?.438f:.3f))<.00001f);
            Kontrol(s.Bos(.01f,.13f,.1f,.12f)==(gizli || yon==MenuYonu.Sol));
            Kontrol(s.Bos(.89f,.13f,.1f,.12f)==(gizli || yon!=MenuYonu.Sol));
        }
        a.Sifirla();
        a.Yaz((k,v)=>kayit[k]=v);
        Kontrol(kayit["ses"]==37 && a.Yon==MenuYonu.Orta && !a.SohbetGizli);
        a.Oku((k,v)=>-1);
        Kontrol(a.Yon==MenuYonu.Orta && !a.SohbetGizli);
        a.Oku((k,v)=>int.MaxValue);
        Kontrol(a.Yon==MenuYonu.Orta && !a.SohbetGizli);
    }

    public static void Sina()
    {
        Tercihler();
        Sayfalar();
        SehirKisayollari();
        int say=0,izlenen=0;
        foreach(bool k in new[]{false,true})
        foreach(int adim in new[]{-1,6,7,8,9,10})
        {
            var tek=new SehirHaritasi(k,null,adim);
            Kontrol(!tek.Git(2) && !tek.Git(-1) && !tek.Git(3) && tek.Yer==0);
            var r=new SehirHaritasi(k,"birlik",adim);
            foreach(int yer in new[]{0,1,2,0})
            {
                if(yer!=r.Yer) Kontrol(r.Git(yer));
                Kontrol(!r.Git(yer));
                Kontrol(r.Adet==(yer==0?12:yer==2?8:adim>=7 && adim<=9?7:6));
                foreach(var (en,boy) in new[]{(500,300),(568,320),(667,375),(880,406),(840,380),(1024,768),(2400,1080),
                    (1330,1000),(1600,1000),(1920,1080),(2000,1000),(2400,1000)})
                foreach(MenuYonu yon in Enum.GetValues<MenuYonu>())
                foreach(bool gizli in new[]{false,true})
                foreach(float dx in new[]{0f,-2f,1f})
                foreach(float sol in new[]{0f,.06f})
                foreach(int takip in yer==0 && adim==-1?new[]{-2,-1,0,1,2,3,4}:new[]{-2})
                {
                    float oran=(float)en*.94f/(boy*(1-2*sol));
                    r.Boyut(oran,16f/9);
                    r.Kaydir(dx,dx);
                    Kontrol(r.X>=0 && r.Y>=0 && r.X+r.W<=1.00001f && r.Y+r.H<=1.00001f);
                    var serit=new SehirHaritasi.Serit(en,boy,yon,gizli,takip!=-2,takip);
                    int adet=0;
                    if(takip!=-2)
                    {
                        izlenen++;
                        int satir=takip<=0?1:takip<=2 || boy==300?2:3;
                        Kontrol(serit.TakipSatir==satir);
                        adet=takip<0?2:3+Math.Min(takip,(satir-1)*2);
                        Kontrol(serit.TakipAdet==adet);
                        for(int i=0;i<adet;i++)
                        {
                            var a=serit.TakipAlani(i);
                            Kontrol(a.x>=0 && a.x+a.w<=1 && a.y>=serit.Ust && a.y+a.h<=1-serit.Ust &&
                                a.w*en>=43.999f && a.h*boy>=43.999f);
                            for(int j=0;j<i;j++)
                            {
                                var b=serit.TakipAlani(j);
                                Kontrol(a.x+a.w<=b.x || b.x+b.w<=a.x || a.y+a.h<=b.y || b.y+b.h<=a.y);
                            }
                        }
                    }
                    var baslik=serit.Alan(1);
                    Kontrol(SehirMenusu.BaslikEn<SehirMenusu.HavaX && baslik.h*boy>=43.999f &&
                        baslik.w*en*SehirMenusu.BaslikEn>=44 && baslik.w*en*(1-SehirMenusu.HavaX)>=44);
                    var sohbet=serit.Alan(3);
                    var savas=serit.Alan(5);
                    bool solda=yon==MenuYonu.Sol;
                    Kontrol((sohbet.w==0)==gizli && (savas.x==0)==solda);
                    Kontrol(solda?sohbet.x+sohbet.w>=.99999f:sohbet.x==0);
                    for(int j=0;j<7;j++)
                    {
                        if(gizli && j==3) continue;
                        var a=serit.Alan(j);
                        Kontrol(a.x>=0 && a.y>=0 && a.x+a.w<=1.00001f && a.y+a.h<=1.00001f);
                        Kontrol(a.w*en/(j==4?6:j==3?2:1)>=43.999f && a.h*boy/(j==3?2:1)>=43.999f);
                        for(int n=0;n<j;n++)
                        {
                            if(gizli && n==3) continue;
                            var b=serit.Alan(n);
                            Kontrol(a.x+a.w<=b.x+.00001f || b.x+b.w<=a.x+.00001f ||
                                a.y+a.h<=b.y+.00001f || b.y+b.h<=a.y+.00001f);
                        }
                    }
                    r.Yerlestir(sol,.035f,1-2*sol,.94f,serit);
                    for(int i=0;i<r.Adet;i++)
                    {
                        var a=r.Kutu[i];
                        Kontrol(serit.Bos(a.x,a.y,a.w,a.h));
                        for(int j=0;j<adet;j++)
                        {
                            var b=serit.TakipAlani(j);
                            Kontrol(a.x+a.w<=b.x || b.x+b.w<=a.x || a.y+a.h<=b.y || b.y+b.h<=a.y);
                        }
                        Kontrol(a.w>0 && a.x>=0 && a.y>=.074f && a.x+a.w<=1.00001f && a.y+a.h<=1.00001f);
                        Kontrol(a.w*en>=43.999f && a.h*boy>=43.999f);
                        Kontrol(a.y*boy>=53.999f && (gizli || a.x+a.w<=sohbet.x+.00001f ||
                            a.x>=sohbet.x+sohbet.w-.00001f || a.y>=sohbet.h-.00001f));
                        Kontrol((1-a.y-a.h)*boy>=87.999f || (a.x*en>=187.999f && (1-a.x-a.w)*en>=207.999f));
                        Kontrol(a.x>=.22f || a.y+a.h<=.86f);
                        Kontrol(a.x+a.w<=.785f || a.y+a.h<=.89f);
                        Kontrol(a.y>=.113f || (a.x>=.156f && a.x+a.w<=.695f));
                        for(int j=0;j<i;j++)
                        {
                            var b=r.Kutu[j];
                            Kontrol(a.x+a.w<=b.x || b.x+b.w<=a.x || a.y+a.h<=b.y || b.y+b.h<=a.y);
                        }
                    }
                    say++;
                }
            }
        }
        Console.WriteLine($"T37 · {say} güvenli yerleşim ({izlenen} izleyicili), üç yön, sohbet açık/kapalı, 44 px, iki halk, üyelik ve Bran adımları GEÇTİ");
    }
}
