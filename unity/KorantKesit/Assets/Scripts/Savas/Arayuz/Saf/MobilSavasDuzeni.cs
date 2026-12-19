using System;

namespace Korant.Savas.Arayuz
{
    // Ekran üzerindeki CSS pikseli, sol üst köken. Kamera ve tam ekran karartma kırpılmaz.
    public readonly struct MobilSavasDuzeni
    {
        public readonly Dikdortgen Alan;
        public readonly float Dpr;
        public readonly bool Dar;
        readonly HudDuzenVerisi d;

        // guvenli, Screen.safeArea gibi sol alt kökenli fiziksel pikseldir.
        public MobilSavasDuzeni(HudDuzenVerisi veri,float en,float boy,float dpr,Dikdortgen guvenli)
        {
            d=veri;
            float sol=Math.Max(0,guvenli.x), sag=Math.Min(en,guvenli.Sag);
            float ust=Math.Max(0,boy-guvenli.Alt), alt=Math.Min(boy,boy-guvenli.y);
            if(sag<=sol || alt<=ust) { sol=ust=0; sag=en; alt=boy; }
            // 500×300'den itibaren bir yerleşim pikseli en az bir ekran pikselidir.
            float normal=Math.Min((sag-sol)/568f,(alt-ust)/320f);
            float altSinir=Math.Min(1,Math.Min((sag-sol)/500f,(alt-ust)/300f));
            Dpr=Math.Max(altSinir,Math.Min(dpr>0?dpr:1f,normal));
            Alan=new Dikdortgen(sol/Dpr,ust/Dpr,(sag-sol)/Dpr,(alt-ust)/Dpr);
            Dar=d.Dar(Alan.g);
        }

        Dikdortgen Temel(string ad)
        {
            var r=d.Hesapla(d.Bul(ad),Alan.g,Alan.yuk);
            r.x+=Alan.x;
            r.y+=Alan.y;
            return r;
        }

        // 500 px içinde sekiz yuva ve üç düğme için 11 × 44 px ayrılır.
        // Kalan 16 px kenarlara ve aralara dağılır. 558 px'de standart düzene ulaşılır.
        const float StandartEn=558;
        bool DarAltSira => Alan.g>0 && Alan.g<StandartEn;
        float Pay => Math.Max(0,Math.Min(1,(Alan.g-500)/(StandartEn-500)));
        static bool AltDugme(string ad) => ad=="hiz" || ad=="oto_iksir" || ad=="otomatik";
        public float DugmeOlcegi(OgeDuzeni o)
        {
            if(!DarAltSira || !AltDugme(o.id)) return 1;
            float en=o.darFarkli?o.dar.g:o.genis.g;
            return en>0 ? (44+6*Pay)/en : 1;
        }
        public float DolguX(BeceriSirasiDuzeni s) => DarAltSira ? 2+6*Pay : s.dolguX;
        public float YuvaX(int i,BeceriSirasiDuzeni s)
            => HudDuzenVerisi.SabitYuvaX(i,DolguX(s),s.yuva,DarAltSira ? 1+Pay : s.aralik);

        public Dikdortgen Oge(string ad)
        {
            var r=Temel(ad);
            if(DarAltSira && (AltDugme(ad) || ad=="kontrol.sag"))
            {
                float kenar=44+6*Pay, ara=1+5*Pay;
                float sag=Alan.Sag-ara;
                if(ad=="kontrol.sag")
                {
                    r.g=3*kenar+2*ara;
                    r.x=sag-r.g;
                }
                else
                {
                    int i=ad=="hiz"?0:ad=="oto_iksir"?1:2;
                    r=new Dikdortgen(sag-kenar-i*(kenar+ara),r.OrtaY-kenar/2,kenar,kenar);
                }
            }
            float araKenar=1+5*Pay;
            // Sol elle otomatik ve hız, sağ elle iksirler. Sekiz sabit hücreyi ve
            // dokunma hedeflerini koruyarak aradaki boşluğu çubuğa dağıt.
            if(ad=="otomatik") r.x=Alan.x+araKenar;
            if(ad=="hiz") r.x=Oge("otomatik").Sag+araKenar;
            if(ad=="oto_iksir") r.x=Alan.Sag-araKenar-r.g;
            if(ad=="kontrol.sag")
            {
                var iksir=Oge("oto_iksir");
                r.x=iksir.x;
                r.g=iksir.g;
            }
            if(ad=="beceri_cubugu")
            {
                var s=d.BeceriSirasi(Alan.g);
                float w=YuvaX(7,s)+s.yuva+DolguX(s);
                float sol=Oge("hiz").Sag+araKenar;
                float sag=Oge("oto_iksir").x-araKenar;
                r.x=Math.Max(sol,Math.Min(Alan.OrtaX-w/2,sag-w));
                r.g=w;
            }
            if(ad=="bilgi_satiri")
                r.y=Math.Min(r.y,Oge("beceri_cubugu").y-r.yuk-2);
            return r;
        }

        public Dikdortgen Birincil()
        {
            float alt=Math.Min(Oge("beceri_cubugu").y,Oge("hiz").y)-4;
            return new Dikdortgen(Alan.Sag-94,alt-44,88,44);
        }

        public Dikdortgen Ayrinti(bool ikili=false) => new Dikdortgen(Alan.x+6,Birincil().y,ikili?64:88,44);

        public Dikdortgen Etkiler() => new Dikdortgen(Alan.x+74,Birincil().y,68,44);

        public Dikdortgen BeceriBilgisi(bool acik,bool ikili=false)
        {
            var b=Birincil();
            float sol=(acik && ikili ? Etkiler() : Ayrinti()).Sag+6;
            float en=Math.Min(520,b.x-6-sol);
            float boy=acik ? Math.Min(158,b.Alt-Alan.y-60) : 44;
            return new Dikdortgen(Math.Max(sol,Alan.OrtaX-en/2),b.Alt-boy,en,boy);
        }

        public Dikdortgen Boss(float en,float boy)
        {
            float ust=Math.Max(Temel("oyuncu_karti").Alt,Temel("hedef_karti").Alt);
            return new Dikdortgen(Alan.OrtaX-en/2,Math.Max(ust,Temel("cikis").Alt)+5,en,boy);
        }

        public Dikdortgen Duyuru(float bossAlt,float boy)
        {
            float y=Math.Max(bossAlt+6,Alan.y+Alan.yuk*.36f-boy/2);
            return new Dikdortgen(Alan.x,y,Alan.g,boy);
        }

        // Ölçek küçüldüğünde görünmez dokunma alanı da aynı oranda küçülmemeli.
        public static float DokunmaAltSiniri(float birim,float olcek)
            => 44*birim/olcek;

        public bool DarSonuc => Alan.g<776 || Alan.yuk<402;

        // Panel sırası Tekrar, Devam, döküm, dönüş. Yerelde yalnız bağlı seçeneklere yer ayır.
        public static (float x,float genislik) SonucDugmesi(int no,bool tekrar,bool devam,float satir,float eskiEn,bool dokum=false)
        {
            int adet=1+(tekrar?1:0)+(devam?1:0)+(dokum?1:0);
            int sira=no==0 && tekrar?0:no==1 && devam?(tekrar?1:0):no==2 && dokum?adet-2:no==3?adet-1:-1;
            if(sira<0) return (0,0);
            if(adet==1) return ((satir-eskiEn)/2,eskiEn);
            float aralik=satir*.02f;
            float en=(satir-aralik*(adet+1))/adet;
            return (aralik+sira*(en+aralik),en);
        }

        public Dikdortgen Sonuc(float en,float boy)
        {
            float s=Math.Min(1,Math.Min((Alan.g-12)/en,(Alan.yuk-10)/boy));
            return new Dikdortgen(Alan.OrtaX-en*s/2,Alan.OrtaY-boy*s/2,en*s,boy*s);
        }
    }
}
