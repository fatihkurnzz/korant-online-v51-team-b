using System;
using System.Collections.Generic;

namespace Korant.Savas.Arayuz
{
    // Sol üst kökenli tuval birimleri. Önce birimin hizasını koru. Dikey yer biterse
    // komşu sütunda en yakın boşluğu ara. Her karede aynı liste yeniden kullanılır.
    public static class BasUstuDuzeni
    {
        // Dalgaya koşarak giren yaratıkların çubukları çıkış düğmesi ve
        // üstteki savaş bilgileri üzerinden geçmesin. Aynı tuval birimleri.
        public static void UstSeridiKoru(MobilSavasDuzeni mobil,float birim,List<Dikdortgen> dolu,Dikdortgen ortak=default)
        {
            void Koru(string ad)
            {
                var r=mobil.Oge(ad);
                if(r.g>0 && r.yuk>0)
                    dolu.Add(new Dikdortgen(r.x*birim,r.y*birim,r.g*birim,r.yuk*birim));
            }
            Koru("oyuncu_karti");
            Koru("hedef_karti");
            Koru("dalga");
            Koru("cikis");
            // Sınır Anıtı ve bölüm sonu can çubuğu yalnız açıkken yer kaplar.
            if(ortak.g>0 && ortak.yuk>0)dolu.Add(ortak);
        }

        public static Dikdortgen Yerlestir(Dikdortgen alan,Dikdortgen istek,float bosluk,List<Dikdortgen> dolu,
            List<Dikdortgen> baslar=null,List<Dikdortgen> govdeler=null)
        {
            istek.x=Math.Max(alan.x,Math.Min(alan.Sag-istek.g,istek.x));
            istek.y=Math.Max(alan.y,Math.Min(alan.Alt-istek.yuk,istek.y));
            var enIyi=istek;
            float uzaklik=float.PositiveInfinity;
            // Bir yüz merkezi kapanıyorsa tüm hat boyunca boş yer ara.
            float ceza=alan.g*alan.g+alan.yuk*alan.yuk+1f;
            bool merkezKapali=false,govdeKapali=false;
            bool kalabalik=baslar!=null && baslar.Count>=4;
            bool yanaAc=kalabalik || (govdeler!=null && govdeler.Count>1);
            void Dene(float x,float y)
            {
                var r=new Dikdortgen(x,y,istek.g,istek.yuk);
                if(x<alan.x || y<alan.y || r.Sag>alan.Sag || r.Alt>alan.Alt) return;
                float dx=x-istek.x,dy=y-istek.y,d=dx*dx+dy*dy;
                // Üstteki komşu birimden yer açmak için yana kaymak,
                // çubuğu kendi savaşçısının göğsüne indirmekten iyidir.
                if(yanaAc && dy>0)d+=dy*dy*2f;
                if(d>=uzaklik) return;
                foreach(var a in dolu)
                {
                    const float pay=.001f;
                    if(r.Sag+bosluk>a.x+pay && a.Sag+bosluk>x+pay &&
                       r.Alt+bosluk>a.y+pay && a.Alt+bosluk>y+pay) return;
                }
                // Can çubukları çakışamaz. Yüz kenarına taşmayı uzaklıkla
                // tart, yüz merkezinin kapanmasını son seçenek olarak tut.
                bool kapali=false,govde=false;
                if(baslar!=null)
                    foreach(var bas in baslar)
                    {
                        if(r.Sag<=bas.x || bas.Sag<=r.x || r.Alt<=bas.y)continue;
                        if(bas.Alt<=r.y)
                        {
                            if(govdeler==null && kalabalik && r.y<bas.Alt+bas.yuk*1.65f)
                            {
                                // Gövdeye taşınca aynı sırada en yakın yana açıl.
                                // Çubuk kendi biriminden kopacaksa bu alan kullanılabilir.
                                govde=true;
                                d+=Math.Max(istek.yuk*istek.yuk*2.2f,istek.g*istek.g*1.05f);
                            }
                            if(d>=uzaklik)return;
                            continue;
                        }
                        float cy=bas.y+bas.yuk*.5f;
                        if(bas.OrtaX>r.x && bas.OrtaX<r.Sag && cy>r.y && cy<r.Alt)
                        {
                            kapali=true;
                            d+=ceza;
                        }
                        else
                        {
                            // Komşu çubuk yüzün kenarını kestiğinde de yan sütunları tara.
                            kapali=true;
                            d+=istek.g*istek.g*(kalabalik ? 1.25f : .75f);
                        }
                        if(d>=uzaklik)return;
                    }
                if(govdeler!=null)
                    foreach(var b in govdeler)
                    {
                        if(r.Sag<=b.x || b.Sag<=x || r.Alt<=b.y || b.Alt<=y)continue;
                        govde=true;
                        // Kenara değmekle göğsü tamamen kapatmayı ayır.
                        // Yüzün merkezini açmak her zaman önce gelir.
                        float pay=Math.Min(r.Sag,b.Sag)-Math.Max(x,b.x);
                        d+=istek.g*istek.g*(.45f+1.4f*pay/Math.Max(1f,b.g));
                        // Sıkışık sırada çubuğun ucu komşunun göğüs
                        // merkezine taşarsa bir sonraki boş sütunu da dene.
                        if(kalabalik && pay>b.g*.33f)
                            d+=istek.g*istek.g*3f;
                        if(d>=uzaklik)return;
                    }
                merkezKapali=kapali;
                govdeKapali=govde;
                uzaklik=d;
                enIyi=r;
            }
            void Sutun(float x)
            {
                Dene(x,istek.y);
                foreach(var a in dolu)
                {
                    if(uzaklik==0) break;
                    Dene(x,a.y-istek.yuk-bosluk);
                    Dene(x,a.Alt+bosluk);
                }
                if(uzaklik==0)return;
                if(govdeler!=null)
                    foreach(var b in govdeler)
                    {
                        if(x>=b.Sag || x+istek.g<=b.x)continue;
                        Dene(x,b.y-istek.yuk-bosluk);
                        Dene(x,b.Alt+bosluk);
                    }
                if(baslar==null)return;
                foreach(var b in baslar)
                {
                    if(x>=b.Sag || x+istek.g<=b.x)continue;
                    Dene(x,b.y-istek.yuk-bosluk);
                    Dene(x,b.Alt+bosluk);
                }
            }
            Sutun(istek.x);
            if(baslar!=null && uzaklik>istek.yuk*istek.yuk)
                foreach(var b in baslar)
                {
                    if(istek.Sag<=b.x || istek.x>=b.Sag)continue;
                    Dene(b.x-istek.g-bosluk,istek.y);
                    Dene(b.Sag+bosluk,istek.y);
                }
            if(govdeler!=null && (merkezKapali || govdeKapali || (yanaAc && enIyi.y>istek.y+istek.yuk*.6f)))
                foreach(var b in govdeler)
                {
                    Sutun(b.x-istek.g-bosluk);
                    Sutun(b.Sag+bosluk);
                }
            if(baslar!=null && (merkezKapali || govdeKapali || (yanaAc && enIyi.y>istek.y+istek.yuk*.6f)))
            {
                foreach(var b in baslar)
                {
                    Sutun(b.x-istek.g-bosluk);
                    Sutun(b.Sag+bosluk);
                }
            }
            if(merkezKapali || govdeKapali || float.IsPositiveInfinity(uzaklik) || (yanaAc && enIyi.y>istek.y+istek.yuk*.6f))
            {
                foreach(var a in dolu)
                {
                    Sutun(a.x-istek.g-bosluk);
                    Sutun(a.Sag+bosluk);
                }
            }
            dolu.Add(enIyi);
            return enIyi;
        }
    }
}
