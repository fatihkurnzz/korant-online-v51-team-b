using System;
using Korant.Motor;

static class HaritaTest
{
    static void Kontrol(bool ok)
    {
        if(!ok) throw new Exception("Harita erişimi veya levha yerleşimi hatalı");
    }
    public static void Sina()
    {
        int say=0;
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
                foreach(float dx in new[]{0f,-2f,1f})
                foreach(float sol in new[]{0f,.06f})
                {
                    float oran=(float)en*.94f/(boy*(1-2*sol));
                    r.Boyut(oran,16f/9);
                    r.Kaydir(dx,dx);
                    Kontrol(r.X>=0 && r.Y>=0 && r.X+r.W<=1.00001f && r.Y+r.H<=1.00001f);
                    var serit=new SehirHaritasi.Serit(en,boy);
                    for(int j=0;j<7;j++)
                    {
                        var a=serit.Alan(j);
                        Kontrol(a.x>=0 && a.y>=0 && a.x+a.w<=1.00001f && a.y+a.h<=1.00001f);
                        Kontrol(a.w*en/(j==4?6:j==3?2:1)>=43.999f && a.h*boy/(j==3?2:1)>=43.999f);
                        for(int n=0;n<j;n++)
                        {
                            var b=serit.Alan(n);
                            Kontrol(a.x+a.w<=b.x+.00001f || b.x+b.w<=a.x+.00001f ||
                                a.y+a.h<=b.y+.00001f || b.y+b.h<=a.y+.00001f);
                        }
                    }
                    r.Yerlestir(sol,.035f,1-2*sol,.94f,en,boy);
                    for(int i=0;i<r.Adet;i++)
                    {
                        var a=r.Kutu[i];
                        Kontrol(serit.Bos(a.x,a.y,a.w,a.h));
                        Kontrol(a.w>0 && a.x>=0 && a.y>=.074f && a.x+a.w<=1.00001f && a.y+a.h<=1.00001f);
                        Kontrol(a.w*en>=43.999f && a.h*boy>=43.999f);
                        Kontrol(a.y*boy>=53.999f && (a.x>=serit.Sohbet-.00001f || a.y*boy>=87.999f));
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
        Console.WriteLine($"T37 · {say} güvenli yerleşim, 44 px, iki halk, üyelik ve Bran adımları GEÇTİ");
    }
}
