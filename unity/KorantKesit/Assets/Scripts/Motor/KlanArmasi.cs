using System;

namespace Korant.Motor
{
    // JsonUtility alanları. Sıralama ve renkler ortak klan tablolarından gelir.
    [Serializable] public sealed class ArmaVerisi
    {
        public bool duzenle;
        public int a,c,boy,sonrakiSeviye;
        public float madalya;
        public string s,basamak;
        public string[] anahtar,ad,zemin,iplik,pelerin;
    }

    public sealed class KlanArmasi
    {
        [Serializable] public sealed class Kayit
        {
            public string type="clan.banner",s;
            public int a,c;
        }
        static readonly string[] Renkler={"Kızıl","Lacivert","Orman","Kömür","Mor","Bakır",
            "Petrol","Krem","Toprak","Bordo","Gece","Zeytin","Altın","Çelik","Siyah","Gül"};
        public readonly ArmaVerisi Veri;
        public int Amblem {get;private set;}
        public int Cift {get;private set;}
        public int Pelerin {get;private set;}
        public int Sekme {get;private set;}
        public int Sayfa {get;private set;}
        public int Secili=>Sekme==0?Amblem:Sekme==1?Cift:Pelerin;
        public int Adet=>Sekme==0?Veri.anahtar.Length:Sekme==1?Veri.zemin.Length:Veri.pelerin.Length;
        public int Son=>(Adet-1)/8;
        public string Ozet=>Veri.ad[Amblem]+" · "+Renkler[Cift]+" sancak · "+Renkler[Pelerin==11?12:Pelerin]+" pelerin";
        public string Boy=>Veri.basamak+(Veri.sonrakiSeviye>0?" · Sonraki boy Sv. "+Veri.sonrakiSeviye:" · En uzun boy");
        public bool Degisti=>Veri.duzenle && (Cift!=Veri.a || Pelerin!=Veri.c || Veri.anahtar[Amblem]!=Veri.s);
        public KlanArmasi(ArmaVerisi veri)
        {
            Veri=veri;
            if(veri?.anahtar?.Length!=32 || veri.ad?.Length!=32 || veri.zemin?.Length!=16 ||
                veri.iplik?.Length!=16 || veri.pelerin?.Length!=12 || veri.boy<0 || veri.boy>=6 ||
                veri.a<0 || veri.a>=16 || veri.c<0 || veri.c>=12 || Array.IndexOf(veri.anahtar,veri.s)<0)
                throw new ArgumentException("Geçersiz sancak verisi.");
            GeriAl();
        }
        public void GeriAl()
        {
            Amblem=Array.IndexOf(Veri.anahtar,Veri.s);
            Cift=Veri.a;
            Pelerin=Veri.c;
            Sayfa=Secili/8;
        }
        public void Ac(int sekme)
        {
            if(sekme<0 || sekme>2) return;
            Sekme=sekme;
            Sayfa=Secili/8;
        }
        public void Cevir(int adim)=>Sayfa=Math.Max(0,Math.Min(Son,Sayfa+adim));
        public bool Sec(int yer)
        {
            int i=Sayfa*8+yer;
            if(!Veri.duzenle || yer<0 || yer>=8 || i>=Adet) return false;
            if(Sekme==0) Amblem=i;
            else if(Sekme==1) Cift=i;
            else Pelerin=i;
            return true;
        }
        public Kayit Komut()=>Degisti?new Kayit{a=Cift,s=Veri.anahtar[Amblem],c=Pelerin}:null;
    }
}
