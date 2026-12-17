using System;

namespace Korant.Motor
{
    // Tekdüze saat kullanır. Oyun saati, haklar ve ödül ortak motorda kalır.
    public sealed class OltaZamani
    {
        public enum Asama { Bekle, Cek, Tut, Kacti }
        readonly double vurus,son,hiz;
        public float Sol {get;}
        public float Sag {get;}
        double baslama;
        bool cekildi;

        public OltaZamani(double an,int beklemeMs,int vurusMs,float hiz,float sol,float genislik)
        {
            vurus=an+beklemeMs/1000d;
            son=vurus+vurusMs/1000d;
            this.hiz=hiz;
            Sol=sol;
            Sag=sol+genislik;
        }

        public Asama Durum(double an)
        {
            if(cekildi) return an>baslama+6 ? Asama.Kacti : Asama.Tut;
            return an<vurus ? Asama.Bekle : an>son ? Asama.Kacti : Asama.Cek;
        }

        public float Konum(double an)
        {
            double x=Math.Max(0,an-baslama)*hiz%2;
            return (float)(x<1?x:2-x);
        }

        // null, şamandıra zamanında çekildi ve tutma aşamasına geçildi.
        public bool? Dokun(double an)
        {
            switch(Durum(an))
            {
                case Asama.Cek:
                    baslama=an;
                    cekildi=true;
                    return null;
                case Asama.Tut:
                    float x=Konum(an);
                    return x>=Sol && x<=Sag;
                default: return false;
            }
        }
    }
}
