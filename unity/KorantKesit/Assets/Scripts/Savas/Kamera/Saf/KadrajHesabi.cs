using System;

namespace Korant.Savas.Kamera
{
    /// <summary>Ekranın güvenli alanı (oran) ve FOV sınırları. Web: savas-kamera.js fit() (üst ~%12 HUD, alt ~%18 beceri çubuğu, yan ±0,94).</summary>
    [Serializable]
    public struct KadrajAyari
    {
        /// <summary>Ekranın üstünden HUD payı (0..1 yükseklik).</summary>
        public float ustPay;
        /// <summary>Ekranın altından beceri çubuğu payı.</summary>
        public float altPay;
        /// <summary>Her iki yandan pay (0..1 genişlik).</summary>
        public float yanPay;
        public float fovEnAz;
        public float fovEnCok;
        /// <summary>Gereken tan(FOV/2) bu oranla büyütülür (nefes payı).</summary>
        public float bosluk;
        /// <summary>Kamera ağırlık merkezini yatayda ortalar (asimetrik dizilimde).</summary>
        public bool yanOrtala;

        public static KadrajAyari Varsayilan => new KadrajAyari
        {
            ustPay = 0.12f,
            altPay = 0.18f,
            yanPay = 0.03f,
            fovEnAz = 28f,
            fovEnCok = 58f,
            bosluk = 1.04f,
            yanOrtala = true,
        };
    }

    public struct KadrajSonucu
    {
        /// <summary>Dikey FOV (derece).</summary>
        public float Fov;
        public Vek3 Konum;
        public Vek3 Bakis;
        /// <summary>FOV tavanı yetmeyince geriye çekilme (m).</summary>
        public float GeriCekilme;
        /// <summary>Yatay ortalama kayması (m).</summary>
        public float YanKayma;
        /// <summary>Kısıtları karşılamak için gereken FOV (sınırlanmadan önce).</summary>
        public float GerekenFov;
        public int NoktaSayisi;
    }

    /// <summary>
    /// En-boy oranına göre kadraj: kamera yönü sabit kalır (taban konum → bakış), bütün noktaları güvenli alana sığdıran en
    /// küçük dikey FOV seçilir. FOV tavanı yetmezse (dar ekran, 4:3) kamera bakış ekseninde geri çekilir. Böylece 20:9'dan
    /// 4:3'e her oranda iki taraf da görünür.
    /// </summary>
    public static class KadrajHesabi
    {
        public const float YakinSinir = 0.3f;

        // İki tarafın gerçek yuvalarını, üst bilgi ve eylem şeridi arasına sığdır.
        // Görüş eksenini çevirmeden kamerayı kendi yukarı ekseninde kaydırmak
        // derinliği değiştirmez. Üst ve alt kenar için gereken açılar tekdüzedir.
        public static KadrajSonucu Savas(Vek3 konum,Vek3 bakis,float oran,Vek3[] p,int n,KadrajAyari a)
        {
            if(p==null || n<=0) return Hesapla(konum,bakis,oran,p,n,a);
            Eksenler(konum,bakis,out var ileri,out _,out var yukari);
            float alt=1f-2f*Sinirla01(a.altPay),ust=1f-2f*Sinirla01(a.ustPay);
            float min=float.MaxValue,max=float.MinValue;
            for(int i=0;i<n;i++)
            {
                float y=Vek3.Nokta(p[i]-konum,yukari);
                min=Math.Min(min,y);
                max=Math.Max(max,y);
            }
            for(int adim=0;adim<14;adim++)
            {
                float orta=(min+max)*.5f,asagi=0,yuksek=0;
                for(int i=0;i<n;i++)
                {
                    var d=p[i]-konum;
                    float y=(Vek3.Nokta(d,yukari)-orta)/Math.Max(YakinSinir,Vek3.Nokta(d,ileri));
                    asagi=Math.Max(asagi,-y);
                    yuksek=Math.Max(yuksek,y);
                }
                if(yuksek*alt>asagi*ust) min=orta;
                else max=orta;
            }
            var kayma=yukari*((min+max)*.5f);
            return Hesapla(konum+kayma,bakis+kayma,oran,p,n,a);
        }

        public static KadrajSonucu Hesapla(Vek3 tabanKonum, Vek3 tabanBakis, float enBoy, Vek3[] noktalar, int sayi, KadrajAyari a)
        {
            var s = new KadrajSonucu { Konum = tabanKonum, Bakis = tabanBakis, NoktaSayisi = sayi };
            if (!(enBoy > 0.01f)) enBoy = 16f / 9f;
            Eksenler(tabanKonum, tabanBakis, out var ileri, out var sag, out var yukari);

            Vek3 konum = tabanKonum, bakis = tabanBakis;
            if (a.yanOrtala && noktalar != null && sayi > 0)
            {
                float enAz = float.MaxValue, enCok = float.MinValue;
                for (int i = 0; i < sayi; i++)
                {
                    float x = Vek3.Nokta(noktalar[i] - tabanKonum, sag);
                    if (x < enAz) enAz = x;
                    if (x > enCok) enCok = x;
                }
                float kayma = 0.5f * (enAz + enCok);
                konum = konum + sag * kayma;
                bakis = bakis + sag * kayma;
                s.YanKayma = kayma;
            }

            float xs = 1f - 2f * Sinirla01(a.yanPay);           // NDC x sınırı (±)
            float ys = 1f - 2f * Sinirla01(a.ustPay);           // NDC y üst
            float ya = 1f - 2f * Sinirla01(a.altPay);           // NDC y alt (mutlak)
            float pay = a.bosluk > 0f ? a.bosluk : 1f;

            float gerekenTan = 0f;
            for (int i = 0; noktalar != null && i < sayi; i++)
            {
                Vek3 d = noktalar[i] - konum;
                float z = Math.Max(YakinSinir, Vek3.Nokta(d, ileri));
                float x = Math.Abs(Vek3.Nokta(d, sag));
                float y = Vek3.Nokta(d, yukari);
                float t = x / (z * enBoy * xs);
                if (t > gerekenTan) gerekenTan = t;
                t = y >= 0f ? y / (z * ys) : -y / (z * ya);
                if (t > gerekenTan) gerekenTan = t;
            }
            gerekenTan *= pay;

            float enAzTan = TanYari(a.fovEnAz), enCokTan = TanYari(a.fovEnCok);
            s.GerekenFov = FovDerece(gerekenTan);
            float tan = Math.Min(enCokTan, Math.Max(enAzTan, gerekenTan));
            s.Fov = FovDerece(tan);

            if (gerekenTan > enCokTan + 1e-6f)
            {
                // FOV tavanında: her nokta için gereken ek uzaklık
                float geri = 0f;
                for (int i = 0; i < sayi; i++)
                {
                    Vek3 d = noktalar[i] - konum;
                    float z = Math.Max(YakinSinir, Vek3.Nokta(d, ileri));
                    float x = Math.Abs(Vek3.Nokta(d, sag));
                    float y = Vek3.Nokta(d, yukari);
                    float g = pay * x / (enBoy * xs * tan) - z;
                    if (g > geri) geri = g;
                    g = (y >= 0f ? pay * y / (ys * tan) : pay * -y / (ya * tan)) - z;
                    if (g > geri) geri = g;
                }
                s.GeriCekilme = geri;
                konum = konum - ileri * geri;
            }
            s.Konum = konum;
            s.Bakis = bakis;
            return s;
        }

        /// <summary>Noktanın verilen kamera ile güvenli alanda olup olmadığı (test ve hata ayıklama).</summary>
        public static bool GuvenliAlanda(Vek3 konum, Vek3 bakis, float fov, float enBoy, Vek3 p, KadrajAyari a, float tolerans = 1e-3f)
        {
            Eksenler(konum, bakis, out var ileri, out var sag, out var yukari);
            Vek3 d = p - konum;
            float z = Vek3.Nokta(d, ileri);
            if (z <= 0f) return false;
            float tan = TanYari(fov);
            float nx = Vek3.Nokta(d, sag) / (z * tan * enBoy);
            float ny = Vek3.Nokta(d, yukari) / (z * tan);
            float xs = 1f - 2f * Sinirla01(a.yanPay), ys = 1f - 2f * Sinirla01(a.ustPay), ya = 1f - 2f * Sinirla01(a.altPay);
            return Math.Abs(nx) <= xs + tolerans && ny <= ys + tolerans && -ny <= ya + tolerans;
        }

        public static void Eksenler(Vek3 konum, Vek3 bakis, out Vek3 ileri, out Vek3 sag, out Vek3 yukari)
        {
            ileri = (bakis - konum).Birim;
            if (ileri.Uzunluk < 0.5f) ileri = new Vek3(0f, 0f, 1f);
            sag = Vek3.Capraz(Vek3.Yukari, ileri).Birim;
            if (sag.Uzunluk < 0.5f) sag = new Vek3(1f, 0f, 0f);
            yukari = Vek3.Capraz(ileri, sag);
        }

        public static float TanYari(float fovDerece) => (float)Math.Tan(fovDerece * Math.PI / 360.0);
        public static float FovDerece(float tanYari) => (float)(Math.Atan(tanYari) * 360.0 / Math.PI);

        static float Sinirla01(float v) => Math.Min(0.45f, Math.Max(0f, v));
    }
}
