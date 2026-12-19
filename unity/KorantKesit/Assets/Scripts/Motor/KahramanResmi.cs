using System;
using System.Globalization;
using System.IO;
using System.IO.Compression;

namespace Korant.Motor
{
    // Yalnız seçili gövde, saç ve sakal tutulur. Çıktı Unity'nin alttan başlayan RGBA32 sırasındadır.
    public sealed class KahramanResmi
    {
        public const int En=512, Boy=768;
        const int Ek=384;
        static void Baslik(BinaryReader oku,string ad,bool ek,out float x,out float y,out float u,out float v)
        {
            if(oku.ReadUInt32()!=0x3152474b || oku.ReadUInt16()!=(ek?Ek:En)
                || oku.ReadUInt16()!=(ek?Ek:Boy))
                throw new InvalidDataException("Görünüş biçimi "+ad);
            x=oku.ReadSingle(); y=oku.ReadSingle(); u=oku.ReadSingle(); v=oku.ReadSingle();
        }

        static void TamOku(Stream gzip,byte[] alan,string ad)
        {
            int i=0;
            while(i<alan.Length)
            {
                int n=gzip.Read(alan,i,alan.Length-i);
                if(n==0) throw new InvalidDataException("Eksik görünüş "+ad);
                i+=n;
            }
        }

        // Savaş kadrosu için tam beden ve renk maskelerini belleğe almadan göz hattını kes.
        public static byte[] KadroPortresi(byte[] veri,int boyut)
        {
            if(boyut<1 || boyut>En) throw new ArgumentOutOfRangeException(nameof(boyut));
            using var akim=new MemoryStream(veri,false);
            using var gzip=new GZipStream(akim,CompressionMode.Decompress);
            using var oku=new BinaryReader(gzip);
            Baslik(oku,"portre",false,out float x,out float y,out float u,out float v);
            int sol=Math.Max(0,Math.Min(En-boyut,(int)Math.Round((x+u)*.5f-boyut*.5f)));
            int ust=Math.Max(0,Math.Min(Boy-boyut,(int)Math.Round((y+v)*.5f-boyut*.46f)));
            var satir=new byte[En*4];
            var kare=new byte[boyut*boyut*4];
            for(int i=0;i<ust+boyut;i++)
            {
                TamOku(gzip,satir,"portre");
                if(i>=ust) Buffer.BlockCopy(satir,sol*4,kare,(ust+boyut-1-i)*boyut*4,boyut*4);
            }
            return kare;
        }

        sealed class Katman
        {
            public string Ad;
            public readonly byte[] Renk, Maske;
            public float X,Y,U,V;

            public Katman(bool ana)
            {
                Renk=new byte[(ana?En*Boy:Ek*Ek)*4];
                if(ana) Maske=new byte[En*Boy*3];
            }
            public void Yukle(string ad,Func<string,byte[]> getir)
            {
                if(Ad==ad) return;
                Ad=null;
                using var akim=new MemoryStream(getir(ad),false);
                using var gzip=new GZipStream(akim,CompressionMode.Decompress);
                using var oku=new BinaryReader(gzip);
                Baslik(oku,ad,Maske==null,out X,out Y,out U,out V);
                void Doldur(byte[] alan) => TamOku(gzip,alan,ad);
                Doldur(Renk);
                if(Maske!=null) Doldur(Maske);
                if(gzip.ReadByte()!=-1) throw new InvalidDataException("Fazla görünüş verisi "+ad);
                Ad=ad;
            }
        }

        readonly Katman ana=new Katman(true), sac=new Katman(false), sakal=new Katman(false);
        // Portredeki göz hattı, gövdeye uygulanan saç ve sakal ile aynı kaynaktan gelir.
        public float GozX => (ana.X+ana.U)*.5f;
        public float GozY => (ana.Y+ana.V)*.5f;
        readonly byte[] cikti=new byte[En*Boy*4];
        readonly Func<string,byte[]> getir;

        public KahramanResmi(Func<string,byte[]> kaynak) => getir=kaynak;
        static int Rgb(string s) => int.Parse(s.Substring(1),NumberStyles.HexNumber,CultureInfo.InvariantCulture);
        static float Ton(int renk,int kanal,float isik,float orta)
        {
            int r=(renk>>(16-8*kanal))&255;
            return isik<orta?r*isik/orta:r+(255-r)*(isik-orta)/(255-orta);
        }
        static byte Bayt(float v) => (byte)Math.Min(255,Math.Max(0,(int)(v+.5f)));

        public byte[] Ciz(KarakterGorunusu g, KarakterGorunusu ilk)
        {
            if(g.race!=ilk.race || g.cls!=ilk.cls || g.gender!=ilk.gender)
                throw new ArgumentException("Karakter ve varsayılan görünüş farklı");
            ana.Yukle(g.race+"_"+g.cls+"_"+g.gender,getir);
            bool orc=g.race=="ocak", buyucu=!orc && g.cls=="mage" && g.gender=="f";
            int kil=Rgb(g.hairColor), ten=Rgb(g.skin), goz=Rgb(g.eyeColor);
            bool h=g.hairColor!=ilk.hairColor, t=g.skin!=ilk.skin, e=g.eyeColor!=ilk.eyeColor;
            for(int y=0;y<Boy;y++)
            {
                int hedef=(Boy-1-y)*En*4;
                Buffer.BlockCopy(ana.Renk,y*En*4,cikti,hedef,En*4);
                if(!h && !t && !e) continue;
                for(int x=0;x<En;x++)
                {
                    int i=(y*En+x)*3;
                    int a=h?ana.Maske[i]:0,b=t?ana.Maske[i+1]:0,c=e?ana.Maske[i+2]:0;
                    if(a+b+c==0) continue;
                    int j=hedef+x*4;
                    float isik=.27f*cikti[j]+.62f*cikti[j+1]+.11f*cikti[j+2];
                    for(int n=0;n<3;n++)
                    {
                        int ham=cikti[j+n];
                        cikti[j+n]=Bayt(ham+(a*(Ton(kil,n,isik,buyucu?168:132)-ham)
                            +b*(Ton(ten,n,isik,orc?134:177)-ham)+c*(Ton(goz,n,isik,121)-ham))/255f);
                    }
                }
            }
            if(g.GorunenSac>0)
            {
                sac.Yukle("hair_"+g.GorunenSac,getir);
                Ekle(sac,kil,false,orc,g.cls=="warrior");
            }
            if(g.GorunenSakal>0)
            {
                sakal.Yukle("beard_"+g.GorunenSakal,getir);
                Ekle(sakal,kil,true,orc,g.cls=="warrior");
            }
            return cikti;
        }

        // Göz hattına göre ters dönüşüm. Ağız ve gözlerin üzerini kapatma.
        void Ekle(Katman parca,int renk,bool cene,bool orc,bool savasci)
        {
            float mx=GozX,my=GozY;
            float dx=ana.U-ana.X,dy=ana.V-ana.Y;
            float olcek=Math.Min(1.1f,Math.Max(.89f,dx/24)), mesafe=(float)Math.Sqrt(dx*dx+dy*dy);
            float cos=dx/mesafe,sin=dy/mesafe;
            float agiz=cene?(orc?(savasci?30:24):25):0;
            float w=parca.U*olcek, h=w*parca.V;
            for(int y=Math.Max(0,(int)my-150);y<Math.Min(Boy,my+165);y++)
            for(int x=Math.Max(0,(int)mx-150);x<Math.Min(En,mx+150);x++)
            {
                float a=x+.5f-mx,b=y+.5f-my;
                float u=a*cos+b*sin,v=b*cos-a*sin;
                if(!cene)
                {
                    if(Math.Abs(u)>120 || Math.Abs(v)>115) continue;
                    float qx=Math.Max(0,Math.Abs(u)-20*olcek+11);
                    float qy=Math.Max(0,Math.Abs(v-15.5f)-10.5f);
                    if(qx*qx+qy*qy<121) continue;
                }
                else if(orc)
                {
                    float ex=u/(savasci?17:13),ey=(v-agiz)/(savasci?9:5);
                    if(ex*ex+ey*ey<1 || Math.Abs(u)>110 || v< -50 || v>135) continue;
                }
                float tx=(u/w+parca.X/128)*Ek-.5f,ty=((v-agiz)/h+parca.Y/128)*Ek-.5f;
                if(tx<0 || ty<0 || tx>=Ek-1 || ty>=Ek-1) continue;
                int ix=(int)tx,iy=(int)ty;
                float rx=tx-ix,ry=ty-iy;
                float alfa=0,parlaklik=0;
                for(int j=0;j<2;j++)
                for(int i=0;i<2;i++)
                {
                    int no=((iy+j)*Ek+ix+i)*4;
                    var p=parca.Renk;
                    float pay=(j==0?1-ry:ry)*(i==0?1-rx:rx)*p[no+3]/255f;
                    alfa+=pay;
                    parlaklik+=pay*(.27f*p[no]+.62f*p[no+1]+.11f*p[no+2]);
                }
                if(alfa<=0) continue;
                int hedef=((Boy-1-y)*En+x)*4;
                float eski=cikti[hedef+3]/255f*(1-alfa),son=alfa+eski;
                for(int i=0;i<3;i++)
                    cikti[hedef+i]=Bayt((Ton(renk,i,parlaklik/alfa,85)*alfa+cikti[hedef+i]*eski)/son);
                cikti[hedef+3]=Bayt(255*son);
            }
        }
    }
}
