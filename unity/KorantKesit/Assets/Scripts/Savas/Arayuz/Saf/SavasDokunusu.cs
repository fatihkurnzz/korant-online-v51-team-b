using System;

namespace Korant.Savas.Arayuz
{
    // Yalnız motorun izin verdiği birimler eklenir. Eşit uzaklıkta ilk aday korunur.
    public struct SavasDokunusu
    {
        float yakinKare;
        double giris;
        public int Secilen { get; private set; }
        public SavasDokunusu(float yakinlikPx)
        {
            yakinKare=yakinlikPx*yakinlikPx;
            giris=double.PositiveInfinity;
            Secilen=-1;
        }

        public static bool Tiklama(float dx,float dy,float dpr)
        {
            float sinir=12*dpr;
            return dpr>0 && dx*dx+dy*dy<sinir*sinir;
        }

        // combat.js: önce en öndeki gövde. Hiçbir gövdeye değmediyse göğüs izdüşümü.
        public void Dene(int id,double mesafe,float dx,float dy)
        {
            if(mesafe>=0 && mesafe<giris)
            {
                giris=mesafe;
                Secilen=id;
            }
            if(!double.IsPositiveInfinity(giris)) return;
            float kare=dx*dx+dy*dy;
            if(kare>=0 && kare<yakinKare)
            {
                yakinKare=kare;
                Secilen=id;
            }
        }

        // world.js: sekizgen prizma, yarıçap / boy = 0,7 / 2,4. Işın köke göre,
        // yön birim uzunlukta. Küçük modellerde 1,8 m'lik insan boyuna göre 1,1 alt sınırı.
        public static double Kesisim(double x,double y,double z,double dx,double dy,double dz,double boy)
        {
            const double yok=double.PositiveInfinity;
            if(!(boy>0) || !(dx*dx+dy*dy+dz*dz>0)) return yok;
            double h=Math.Max(boy,1.8*1.1), yaricap=h*(.7/2.4);
            double ilk=0,son=yok;
            const double k=.4142135623730951; // tan(π/8)
            if(!Kes(y-boy*.5,dy,h*.5,ref ilk,ref son) ||
               !Kes(x+k*z,dx+k*dz,yaricap,ref ilk,ref son) ||
               !Kes(x-k*z,dx-k*dz,yaricap,ref ilk,ref son) ||
               !Kes(z+k*x,dz+k*dx,yaricap,ref ilk,ref son) ||
               !Kes(z-k*x,dz-k*dx,yaricap,ref ilk,ref son)) return yok;
            return ilk;
        }

        // Karşılıklı iki yüz arasındaki geçerli ışın aralığını daralt.
        static bool Kes(double p,double v,double pay,ref double ilk,ref double son)
        {
            if(Math.Abs(v)<1e-9) return Math.Abs(p)<=pay;
            double a=(-pay-p)/v,b=(pay-p)/v;
            ilk=Math.Max(ilk,Math.Min(a,b));
            son=Math.Min(son,Math.Max(a,b));
            return ilk<=son;
        }
    }
}
