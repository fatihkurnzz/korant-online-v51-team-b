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
                foreach(float oran in new[]{1.33f,1.6f,16f/9,2f,880f/406,2.4f})
                foreach(float dx in new[]{0f,-2f,1f})
                foreach(float sol in new[]{0f,.06f})
                {
                    r.Boyut(oran,16f/9);
                    r.Kaydir(dx,dx);
                    Kontrol(r.X>=0 && r.Y>=0 && r.X+r.W<=1.00001f && r.Y+r.H<=1.00001f);
                    r.Yerlestir(sol,.035f,1-2*sol,.94f);
                    for(int i=0;i<r.Adet;i++)
                    {
                        var a=r.Kutu[i];
                        Kontrol(a.w>0 && a.x>=0 && a.y>=.074f && a.x+a.w<=1.00001f && a.y+a.h<=1.00001f);
                        Kontrol(a.x>=.22f || a.y+a.h<=.86f);
                        Kontrol(a.x+a.w<=.785f || a.y+a.h<=.89f);
                        Kontrol(a.y>=.113f || (a.x>=.156f && a.x+a.w<=.844f));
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
        Console.WriteLine($"Harita: {say} yerleşim, üyelik ve Bran adımları GEÇTİ");
    }
}
