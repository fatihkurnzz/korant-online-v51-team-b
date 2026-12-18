using System;

namespace Korant.Motor
{
    public static class SehirMenusu
    {
        // İlk sütundaki hedeflerin sırası diyar-simgeleri içindeki zarf, kupa ve dişliyle aynı.
        static readonly string[] Hedefler={"posta","unvan","sesAyarlari","skills","sosyal","karakterSec"};
        public const int Adet=6;
        // Arma soldaki beşte birlik alanı, metal süs sağ kenarı kaplar.
        public const float BaslikEn=.59f, HavaX=.60f;

        // Yeni bir hedef eklendiğinde ya da aynı hedef iki kez geldiğinde standart listeyi koru.
        public static bool Sirala(int adet,Func<int,string> hedef,int[] satir)
        {
            if(adet!=Adet) return false;
            for(int i=0;i<Adet;i++) satir[i]=-1;
            for(int i=0;i<adet;i++)
            {
                int sira=Array.IndexOf(Hedefler,hedef(i));
                if(sira<0 || satir[sira]>=0) return false;
                satir[sira]=i;
            }
            return true;
        }

        public static (float x,float y,float w,float h) Tus(int i) =>
            (i<3?.045f:.56f,.62f-(i%3)*.195f,i<3?.50f:.395f,.18f);

        // Kaynak 624 × 328. Unity dokuyu sol alttan okur. Küçük simgelerin çevresindeki bantları at.
        public static (int x,int y,int w,int h) Kesim(int halk,int simge)
        {
            int sutun=simge%6, sira=3-2*halk-simge/6;
            return simge<6 ? (sutun*104,sira*82,104,82) : (sutun*104+32,sira*82+21,40,40);
        }
    }
}
