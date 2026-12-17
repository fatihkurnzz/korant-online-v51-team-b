using System;

namespace Korant.Savas.Arayuz
{
    // Ekran üzerindeki CSS pikseli, sol üst köken. Kamera ve tam ekran karartma kırpılmaz.
    public readonly struct MobilSavasDuzeni
    {
        public readonly Dikdortgen Alan;
        public readonly float Dpr;
        public readonly bool Dar;
        readonly HudDuzenVerisi d;

        // guvenli, Screen.safeArea gibi sol alt kökenli fiziksel pikseldir.
        public MobilSavasDuzeni(HudDuzenVerisi veri,float en,float boy,float dpr,Dikdortgen guvenli)
        {
            d=veri;
            float sol=Math.Max(0,guvenli.x), sag=Math.Min(en,guvenli.Sag);
            float ust=Math.Max(0,boy-guvenli.Alt), alt=Math.Min(boy,boy-guvenli.y);
            if(sag<=sol || alt<=ust) { sol=ust=0; sag=en; alt=boy; }
            // Yüksek dpi bildiren küçük ekranlarda sekiz yuva ve üç kontrolü birlikte tut.
            Dpr=Math.Min(dpr>0?dpr:1f,Math.Min((sag-sol)/568f,(alt-ust)/320f));
            Alan=new Dikdortgen(sol/Dpr,ust/Dpr,(sag-sol)/Dpr,(alt-ust)/Dpr);
            Dar=d.Dar(Alan.g);
        }

        Dikdortgen Temel(string ad)
        {
            var r=d.Hesapla(d.Bul(ad),Alan.g,Alan.yuk);
            r.x+=Alan.x;
            r.y+=Alan.y;
            return r;
        }

        public Dikdortgen Oge(string ad)
        {
            var r=Temel(ad);
            if(ad=="beceri_cubugu")
            {
                var s=d.BeceriSirasi(Alan.g);
                float w=HudDuzenVerisi.SabitYuvaX(7,2*s.dolguX,s.yuva,s.aralik)+s.yuva;
                float sag=Temel("otomatik").x-6;
                r.x=Math.Max(Alan.x+2,Math.Min(r.OrtaX-w/2,sag-w));
                r.g=w;
            }
            if(ad=="bilgi_satiri")
                r.y=Math.Min(r.y,Oge("beceri_cubugu").y-r.yuk-2);
            return r;
        }

        public Dikdortgen Boss(float en,float boy)
        {
            float ust=Math.Max(Temel("oyuncu_karti").Alt,Temel("hedef_karti").Alt);
            return new Dikdortgen(Alan.OrtaX-en/2,Math.Max(ust,Temel("cikis").Alt)+5,en,boy);
        }

        public Dikdortgen Duyuru(float bossAlt,float boy)
        {
            float y=Math.Max(bossAlt+6,Alan.y+Alan.yuk*.36f-boy/2);
            return new Dikdortgen(Alan.x,y,Alan.g,boy);
        }

        // Ölçek küçüldüğünde görünmez dokunma alanı da aynı oranda küçülmemeli.
        public static float DokunmaAltSiniri(float birim,float olcek)
            => 44*birim/olcek;

        public bool DarSonuc => Alan.g<776 || Alan.yuk<402;

        public Dikdortgen Sonuc(float en,float boy)
        {
            float s=Math.Min(1,Math.Min((Alan.g-12)/en,(Alan.yuk-10)/boy));
            return new Dikdortgen(Alan.OrtaX-en*s/2,Alan.OrtaY-boy*s/2,en*s,boy*s);
        }
    }
}
