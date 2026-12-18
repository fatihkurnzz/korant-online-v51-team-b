namespace Korant.Motor
{
    // Yalnız onaylanmış giriş burada bekler. Dönem ve hak son kontrolde yeniden okunur.
    public sealed class YeminToreni<T> where T : class
    {
        public const double Sure=2.6;
        T istek;
        long ekran;
        int oyuncu;
        double baslangic;
        public bool Acik => istek!=null;

        public bool Basla(T onay,long sayfa,int kim,double an)
        {
            if(Acik || onay==null) return false;
            istek=onay;
            ekran=sayfa;
            oyuncu=kim;
            baslangic=an;
            return true;
        }

        public float Gecen(double an,bool sabit)
            => sabit?(float)Sure:(float)System.Math.Max(0,System.Math.Min(an-baslangic,Sure));

        public void Vazgec() => istek=null;

        public T Al(long sayfa,int kim,double an,bool atla)
        {
            if(!Acik) return null;
            if(ekran!=sayfa || oyuncu!=kim || an<baslangic) { Vazgec(); return null; }
            if(!atla && an<baslangic+Sure) return null;
            var sonuc=istek;
            Vazgec();
            return sonuc;
        }
    }
}
