using System;
using System.Collections.Generic;

namespace Korant.Savas.Arayuz
{
    // Sol üst kökenli tuval birimleri. Önce birimin hizasını koru. Dikey yer biterse
    // komşu sütunda en yakın boşluğu ara. Her karede aynı liste yeniden kullanılır.
    public static class BasUstuDuzeni
    {
        public static Dikdortgen Yerlestir(Dikdortgen alan,Dikdortgen istek,float bosluk,List<Dikdortgen> dolu)
        {
            istek.x=Math.Max(alan.x,Math.Min(alan.Sag-istek.g,istek.x));
            istek.y=Math.Max(alan.y,Math.Min(alan.Alt-istek.yuk,istek.y));
            var enIyi=istek;
            float uzaklik=float.PositiveInfinity;
            void Dene(float x,float y)
            {
                var r=new Dikdortgen(x,y,istek.g,istek.yuk);
                if(x<alan.x || y<alan.y || r.Sag>alan.Sag || r.Alt>alan.Alt) return;
                float dx=x-istek.x,dy=y-istek.y,d=dx*dx+dy*dy;
                if(d>=uzaklik) return;
                foreach(var a in dolu)
                {
                    const float pay=.001f;
                    if(r.Sag+bosluk>a.x+pay && a.Sag+bosluk>x+pay &&
                       r.Alt+bosluk>a.y+pay && a.Alt+bosluk>y+pay) return;
                }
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
            }
            Sutun(istek.x);
            if(float.IsPositiveInfinity(uzaklik))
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
