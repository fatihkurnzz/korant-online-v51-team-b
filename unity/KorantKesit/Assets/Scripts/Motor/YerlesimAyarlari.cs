using System;

namespace Korant.Motor
{
    public enum MenuYonu { Orta, Sol, Sag }

    // Cihaz tercihi. Karakter ve dünya kayıtlarının dışında kalır.
    public sealed class YerlesimAyarlari
    {
        const string YonAnahtari="korant.yerlesim.yon", GizliAnahtari="korant.yerlesim.sohbetGizli";
        public MenuYonu Yon {get; private set;}
        public bool SohbetGizli {get; private set;}

        public void Oku(Func<string,int,int> oku)
        {
            YonSec((MenuYonu)oku(YonAnahtari,0));
            SohbetGizli=oku(GizliAnahtari,0)==1;
        }
        public void Yaz(Action<string,int> yaz)
        {
            yaz(YonAnahtari,(int)Yon);
            yaz(GizliAnahtari,SohbetGizli?1:0);
        }
        public void YonSec(MenuYonu yon) => Yon=yon==MenuYonu.Sol || yon==MenuYonu.Sag?yon:MenuYonu.Orta;
        public void SohbetGizle(bool gizle) => SohbetGizli=gizle;
        public void Sifirla() { Yon=MenuYonu.Orta; SohbetGizli=false; }
        public SehirHaritasi.Serit Serit(float en,float boy) => new SehirHaritasi.Serit(en,boy,Yon,SohbetGizli);
    }
}
