using System;

namespace Korant.Motor
{
    [Serializable]
    public sealed class DonanimParcasi
    {
        public int id,arti;
        public string taban,yuva,ad;
    }

    [Serializable]
    public sealed class DonanimSecimi
    {
        public string ad,once,sonra;
        public string[] farklar;
        public const int Satir=4;
        public int SonSayfa=>Math.Max(0,((farklar?.Length??0)-1)/Satir);
        public bool secili;
        public DonanimParcasi[] parcalar;
    }

    [Serializable]
    public sealed class DonanimPlani
    {
        public int id;
        public string ad,halk,sinif,cins,engel;
        public bool takili;
        public DonanimParcasi[] mevcut;
        public DonanimSecimi[] secimler;

        public int Onerilen => secimler==null || secimler.Length>2 ? -1 :
            Array.FindIndex(secimler,x=>x!=null && x.secili && x.parcalar!=null);
    }

    public static class DonanimKamerasi
    {
        // ARGB32 + 24 bit derinlik ve stencil. MSAA ve mipmap yok.
        public static (int en,int boy) Boyut(int en,int boy,bool dusuk)
        {
            if(en<=0 || boy<=0) return (0,0);
            double oran=Math.Min(1,1024d/Math.Max(en,boy));
            int Kenar(int px)=>Math.Max(1,(int)Math.Round(px*oran)/(dusuk?2:1));
            return (Kenar(en),Kenar(boy));
        }
    }

    public sealed class DonanimDonusu
    {
        double aci,hiz;
        public float Aci => (float)aci;
        public void Durdur() => hiz=0;
        public void Sifirla() { aci=0; Durdur(); }
        void Ekle(double derece) => aci=((aci+derece)%360+360)%360;

        public void Surukle(float piksel,float dpi,float sure)
        {
            if(float.IsNaN(piksel) || float.IsInfinity(piksel)) { Durdur(); return; }
            // 2,5 inç yatay hareket bir tur. DPI vermeyen aygıtta 720 piksel.
            double derece=-144d*piksel/(dpi>=72 && dpi<=1200 ? dpi : 288);
            Ekle(derece);
            hiz=sure>0 && sure<.15f ? Math.Max(-540,Math.Min(540,derece/sure)) : 0;
        }

        public bool Ilerle(float sure,bool hareketAz)
        {
            if(hareketAz || !(sure>0) || sure>.25f) Durdur();
            if(hiz==0) return false;
            double kalan=hiz*Math.Exp(-7*sure);
            Ekle((hiz-kalan)/7);
            hiz=Math.Abs(kalan)<.5 ? 0 : kalan;
            return true;
        }
    }
}
