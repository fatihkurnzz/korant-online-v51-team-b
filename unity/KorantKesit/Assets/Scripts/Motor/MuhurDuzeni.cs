using System;

namespace Korant.Motor
{
    // Güvenli alan piksel cinsindendir. Çerçeve ve taşlar aynı kareye göre ortalanır.
    public readonly struct MuhurDuzeni
    {
        public const float GeriBoy=.15f, IpucuBoy=.15f, SayfaBoy=.18f, OzetBoy=.85f;
        public readonly float Kenar, Alt, IcBosluk;
        public MuhurDuzeni(float en,float boy)
        {
            en=Math.Max(1,en);
            boy=Math.Max(1,boy);
            // Önce çerçevenin iç boşluğunu daralt, gerekirse yanlardan yer al.
            // Yedi satır için 308 px yoksa taşlar güvenli alanın tüm yüksekliğini kullanır.
            float normal=Math.Min(en*.54f,boy*.95f);
            float tahta=Math.Max(normal,Math.Min(309f,Math.Min(boy,en*.62f)));
            float kare=Math.Min(tahta,Math.Max(309f,tahta*.92f));
            Kenar=(1-tahta/en)*.5f;
            Alt=(1-tahta/boy)*.5f;
            IcBosluk=(1-kare/tahta)*.5f;
        }
        public (float x,float y,float w) Hucre(int i)
        {
            float w=(1-2*IcBosluk)/7;
            return (IcBosluk+i%7*w,IcBosluk+(6-i/7)*w,w);
        }
    }
}
