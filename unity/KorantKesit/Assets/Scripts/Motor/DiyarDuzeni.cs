using System;

namespace Korant.Motor
{
    // Vahran, KOR-SAH-049. Kaynaktaki işaretler sol üstten, Unity çıpaları sol alttan ölçülür.
    public readonly struct DiyarDuzeni
    {
        public const int En=2336, Boy=1752;
        public readonly float Genislik,Yukseklik,Pay,Baslik,Satir,HaritaEn,HaritaBoy,Hedef;
        public float Sol=>Pay;
        public float Sutun=>HaritaEn+2*Pay;
        public float SutunEn=>Genislik-Sutun-Pay;
        public float Alt=>(Yukseklik-Baslik-HaritaBoy)/2;
        public float SatirAlt(int i)=>Pay+(4-i)*(Satir+Pay);
        // Daha dar yüzeylerde aynı kurallı metin listesi kullanılır.
        public bool Sigiyor=>Satir>=44 && SutunEn>=196 && HaritaEn*425/En>=Hedef+2;

        public DiyarDuzeni(float w,float h)
        {
            Genislik=w;
            Yukseklik=h;
            Pay=Math.Max(5,h*.014f);
            Baslik=Math.Max(44,h*.13f);
            Satir=(h-Baslik-6*Pay)/5;
            HaritaEn=Math.Min(w*.55f,(h-Baslik-2*Pay)*En/Boy);
            HaritaBoy=HaritaEn*Boy/En;
            Hedef=Math.Max(44,HaritaEn*.09f);
        }

        public (float x,float y) Merkez(int id)
        {
            (int x,int y)=id switch {
                1=>(1412,690),2=>(1837,431),3=>(931,993),4=>(656,424),
                _=>throw new ArgumentOutOfRangeException(nameof(id))
            };
            return (Sol+HaritaEn*x/En,Alt+HaritaBoy*(Boy-y)/Boy);
        }
    }
}
