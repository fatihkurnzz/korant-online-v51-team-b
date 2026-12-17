using System;

namespace Korant.Motor
{
    public sealed class OkumaAyarlari
    {
        const string Boy="korant.okuma.boy", Kontrast="korant.okuma.kontrast", Isaret="korant.okuma.isaret";
        public int Boyut { get; private set; }
        public bool YuksekKontrast { get; private set; }
        public bool RenkIsaretleri { get; private set; }
        public string BoyutAdi => Boyut==2?"Çok büyük":Boyut==1?"Büyük":"Normal";

        public void Oku(Func<string,int,int> oku)
        {
            int boy=oku(Boy,0);
            Boyut=boy==1 || boy==2?boy:0;
            YuksekKontrast=oku(Kontrast,0)==1;
            RenkIsaretleri=oku(Isaret,0)==1;
        }

        public void Yaz(Action<string,int> yaz)
        {
            yaz(Boy,Boyut);
            yaz(Kontrast,YuksekKontrast?1:0);
            yaz(Isaret,RenkIsaretleri?1:0);
        }

        public void BoyutDegistir()=>Boyut=(Boyut+1)%3;
        public void KontrastDegistir()=>YuksekKontrast=!YuksekKontrast;
        public void IsaretDegistir()=>RenkIsaretleri=!RenkIsaretleri;
        public void Sifirla()=>Oku((_,d)=>d);

        // Webdeki %112 ve %125. Her seferinde özgün punto kullanılır.
        public int Yuzde=>Boyut==2?125:Boyut==1?112:100;
        public int Punto(int temel)=>(temel*Yuzde+50)/100;
        public static byte Parlat(byte kanal)=>(byte)(190+kanal*65/255);
        public static int GolgeSayisi(int adet)=>adet<=13000?4:adet<=32000?1:0;
        public int Cizgi(int derece)=>RenkIsaretleri && derece>=0 && derece<=2?derece+1:0;
        public string Deger(string metin,bool eksik,bool degisti)
        {
            if(string.IsNullOrEmpty(metin)) return "";
            if(!RenkIsaretleri) return metin;
            return eksik?"! "+metin:degisti?"* "+metin:metin;
        }
    }
}
