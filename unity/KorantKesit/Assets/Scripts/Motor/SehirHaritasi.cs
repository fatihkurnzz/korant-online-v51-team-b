using System;

namespace Korant.Motor
{
    public sealed class SehirHaritasi
    {
        public readonly struct Nokta
        {
            public readonly string Id, Ad;
            public readonly float X,Y;
            public Nokta(string id,string ad,float x,float y)
            { Id=id; Ad=ad; X=x/100; Y=1-y/100; }
        }
        // hub2d.js K11 — sol üstten yüzde. Harita üzerindeki yazılar görselden bağımsızdır.
        static Nokta[] Kent(bool k) => new Nokta[] {
            new Nokta("king", k?"Kral Volgar":"Kral Edran",43,12),
            new Nokta("clanhq","Kral Otağı",58,12),
            new Nokta("mine","Maden",k?11.4f:9.65f,k?48.8f:33),
            new Nokta("anvil","Örs",k?28.7f:29,k?43.7f:28.1f),
            new Nokta("han","Han",k?15.9f:15.6f,k?76.5f:56.9f),
            new Nokta("zaferAniti","Zafer Anıtı",k?30.4f:32.9f,k?73.9f:76.1f),
            new Nokta("monument","Taş Yemini",50,k?63.1f:40.4f),
            new Nokta("portal","Işınlanma Kapısı",50,k?88.6f:86.3f),
            new Nokta("iksir","İksir ve Parşömen",k?69.2f:73.3f,k?45.2f:21.9f),
            new Nokta("karaborsa","Karaborsa",k?70.9f:71.2f,k?71.8f:54.5f),
            new Nokta("wheel","Kader Çarkı",k?87.5f:89.4f,k?48.3f:25.3f),
            new Nokta("ahir","Ahır",k?86.1f:88.7f,k?81:61.1f)
        };
        static readonly Nokta[] Elentha=Kent(false), Kragmir=Kent(true);
        static readonly Nokta[] Pazar={
            new Nokta("portal","Işınlanma Kapısı",50,27),new Nokta("karaborsa","Karaborsa",76,36),
            new Nokta("c_silah","Tezgâhlar",82,61),new Nokta("yashka","Şaman Yashka",38,54),
            new Nokta("merchant","Tüccar Halvor",19,58),new Nokta("pazar","Pazar ve İskele",30,40),
            new Nokta("child","Küçük Bran",36,68)
        };
        static readonly Nokta[] Oba={
            new Nokta("portal","Işınlanma Kapısı",41,23),new Nokta("k_sancak","Sancak Direği",22,32),
            new Nokta("k_hq","Karargâh ve Salon",54,44),new Nokta("k_hazine","Klan Hazinesi",16,47),
            new Nokta("k_dukkan","Klan Dükkânı",34,57),new Nokta("k_gorev","Görev Panosu",53,61),
            new Nokta("k_av","Oba Avı ve Hisar",80,52),new Nokta("gate","Kapı",35,73)
        };
        readonly bool kragmir, klan, bran;
        public int Yer {get; private set;}
        // Pazar yolculuğundan sonra bir savaş veya yeniden açılış rehberi başkente döndürmesin.
        public static int OgreticiYeri(int adim) => adim>=5 && adim<=12 ? 1 : 0;
        public Nokta[] Noktalar => Yer==2?Oba:Yer==1?Pazar:kragmir?Kragmir:Elentha;
        public int Adet => Noktalar.Length-(Yer==1 && !bran?1:0);
        public bool Gidilir(int yer) => yer>=0 && yer<=2 && yer!=Yer && (yer!=2 || klan);
        public SehirHaritasi(bool k,string uyelik,int adim)
        { kragmir=k; klan=!string.IsNullOrWhiteSpace(uyelik); bran=adim>=7 && adim<=9; }
        public bool Git(int yer)
        {
            if(!Gidilir(yer)) return false;
            Yer=yer; X=(1-W)/2; Y=(1-H)/2; return true;
        }
        public float X {get;private set;}
        public float Y {get;private set;}
        public float W {get;private set;}=1;
        public float H {get;private set;}=1;
        static float Sinir(float v,float m) => Math.Max(0,Math.Min(m,v));
        public void Boyut(float ekran,float resim)
        {
            if(ekran<=0 || resim<=0) throw new ArgumentOutOfRangeException();
            float x=X+W/2,y=Y+H/2;
            W=Math.Min(1,ekran/resim); H=Math.Min(1,resim/ekran);
            X=Sinir(x-W/2,1-W); Y=Sinir(y-H/2,1-H);
        }
        public readonly (float x,float y,float w,float h)[] Kutu=new (float,float,float,float)[12];
        // Referans boyutları güvenli alanın piksel ölçülerine göre sınırla.
        // Büyük ekranlarda konumları koru, dar ekranlarda her menü sırasına en az 44 px ayır.
        public readonly struct Serit
        {
            public readonly float Profil, Kaynak, Sohbet, Ust, Alt, Tus, Cubuk, Baslangic, Savas;
            readonly float sohbetX,savasX;
            public readonly int TakipSatir,TakipAdet;
            readonly float takipEn,acKapat;
            const float Ara=.004f;
            public Serit(float en,float boy,MenuYonu yon=MenuYonu.Orta,bool sohbetGizli=false,
                bool takip=false,int gunluk=-1)
            {
                en=Math.Max(500,en);
                boy=Math.Max(300,boy);
                Profil=Math.Max(.28f,188/en);
                Kaynak=Math.Max(.24f,208/en);
                Savas=.16f;
                Cubuk=Math.Max(.40f,264/en);
                Sohbet=sohbetGizli?0:Math.Min(Math.Max(.25f,182/en),1-Savas-Cubuk-.004f);
                bool sol=yon==MenuYonu.Sol;
                sohbetX=sol?1-Sohbet:0;
                savasX=sol?0:1-Savas;
                float sag=1-Savas-Cubuk-.002f;
                Baslangic=sol?Savas+.002f:yon==MenuYonu.Sag?sag:
                    Math.Min(sag,Math.Max(Sohbet+.002f,(1-Cubuk)/2));
                Ust=Math.Max(.195f,88/boy);
                Alt=Math.Max(.12f,54/boy);
                Tus=Math.Max(.108f,44/boy);
                // gunluk < 0 kapalı. Sıfır günlük kaldığında da Tümü erişilebilir.
                TakipSatir=!takip?0:gunluk<=0?1:gunluk<=2 || 3*(Tus+Ara)>1-2*Ust?2:3;
                takipEn=!takip?0:gunluk<0?Math.Max(.315f,210/en):.50f;
                acKapat=Math.Max(.052f,44/en);
                TakipAdet=!takip?0:gunluk<0?2:3+Math.Min(gunluk,2*(TakipSatir-1));
            }

            // 0 ana hedef, 1 aç/kapat, 2 defter, 3–6 günlük hedefler.
            public (float x,float y,float w,float h) TakipAlani(int i)
            {
                float y=1-Ust-Ara-Tus;
                float tum=TakipAdet>2?Math.Max(.078f,acKapat):0;
                float yari=(takipEn-Ara)/2;
                return i switch {
                    0 => (0,y,takipEn-acKapat-Ara-(tum>0?tum+Ara:0),Tus),
                    1 => (takipEn-acKapat,y,acKapat,Tus),
                    2 => (takipEn-acKapat-Ara-tum,y,tum,Tus),
                    >=3 and <=6 => ((i-3)%2*(yari+Ara),y-(1+(i-3)/2)*(Tus+Ara),yari,Tus),
                    _ => throw new ArgumentOutOfRangeException(nameof(i))
                };
            }

            public (float x,float y,float w,float h) Hatirlatma =>
                (Profil+.004f,1-Tus,1-Profil-Kaynak-.008f,Tus);

            public (float x,float y,float w,float h) Merkez(bool haber)
            {
                var a=Hatirlatma;
                float en=Math.Min(.205f,(a.w-.008f)/2);
                float orta=a.x+a.w*.5f;
                return (haber?orta+.004f:orta-.004f-en,a.y,en,a.h);
            }

            public (float x,float y,float w,float h) Alan(int i) => i switch {
                0 => (0,1-Ust,Profil,Ust),
                1 => (1-Kaynak,1-Ust/2,Kaynak,Ust/2),
                2 => (1-Kaynak,1-Ust,Kaynak,Ust/2),
                3 => (sohbetX,0,Sohbet,Ust),
                4 => (Baslangic,0,Cubuk,Alt),
                5 => (savasX,0,Savas,Alt),
                6 => (.42f,1-Tus,.16f,Tus),
                _ => throw new ArgumentOutOfRangeException(nameof(i))
            };

            public bool Bos(float x,float y,float w,float h)
            {
                if(TakipSatir>0 && x<takipEn && y+h>1-Ust-TakipSatir*(Tus+Ara)) return false;
                if(y<Alt || (Sohbet>0 && y<Ust && x<sohbetX+Sohbet && x+w>sohbetX)) return false;
                return y+h<=1-Ust || (x>=Profil && x+w<=1-Kaynak && y+h<=1-Tus);
            }
        }

        // Önce doğal konumu dene. Çentik veya kırpma levhaları çakıştırırsa en yakın boşluğu seç.
        public void Yerlestir(float sol,float alt,float gen,float yuk,float en,float boy)
            => Yerlestir(sol,alt,gen,yuk,new Serit(en,boy));

        public void Yerlestir(float sol,float alt,float gen,float yuk,Serit serit)
        {
            for(int i=0;i<Adet;i++)
            {
                var a=Noktalar[i];
                float w=a.Ad.Length>12?.154f:.132f;
                float h=serit.Tus;
                float x=Sinir(((a.X-X)/W-sol)/gen-w/2,1-w);
                float y=serit.Alt+Sinir(((a.Y-Y)/H-alt)/yuk-h/2-serit.Alt,1-serit.Alt-h);
                float enIyi=float.MaxValue;
                for(int t=-1;t<21*18;t++)
                {
                    float u=t<0?x:t%21*(1-w)/20;
                    float v=t<0?y:serit.Alt+t/21*(1-serit.Alt-h)/17;
                    float fark=4*(x-u)*(x-u)+(y-v)*(y-v);
                    if(fark>=enIyi || !serit.Bos(u,v,w,h)) continue;
                    bool uygun=true;
                    for(int j=0;j<i;j++)
                    {
                        var b=Kutu[j];
                        if(u<b.x+b.w+.003f && u+w+.003f>b.x && v<b.y+b.h+.003f && v+h+.003f>b.y)
                        { uygun=false; break; }
                    }
                    if(!uygun) continue;
                    enIyi=fark;
                    Kutu[i]=(u,v,w,h);
                    if(t<0) break;
                }
                if(enIyi==float.MaxValue)
                {
                    if(serit.TakipSatir==0)
                    {
                        for(int s=0;s<Adet;s++)
                            Kutu[s]=((s%6+.04f)/6,s<6?.505f:.495f-h,.92f/6,h);
                        return;
                    }
                    // Dar ekranda her sütunu sohbetin üstünden başlat. İzleyiciyi kapatma.
                    int n=0;
                    for(int j=0;j<8 && n<Adet;j++)
                    {
                        float solX=j/8f+.002f;
                        float taban=serit.Bos(solX,serit.Alt,.121f,h)?serit.Alt:serit.Ust;
                        for(float v=taban;n<Adet && serit.Bos(solX,v,.121f,h);v+=h+.004f)
                            Kutu[n++]=(solX,v,.121f,h);
                    }
                    if(n!=Adet) throw new InvalidOperationException("Şehir levhaları sığmadı.");
                    return;
                }
            }
        }
        public void Kaydir(float dx,float dy)
        { X=Sinir(X-dx*W,1-W); Y=Sinir(Y-dy*H,1-H); }
    }
}
