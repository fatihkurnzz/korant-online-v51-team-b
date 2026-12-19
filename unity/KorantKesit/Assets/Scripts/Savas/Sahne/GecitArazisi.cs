using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Korant.Savas
{
    // Dekor savaşın rastgelelik kaynağına veya hareket alanına dokunmaz.
    // Birleştirilmiş ağ ve doku yalnız yüklemede oluşturulur.
    internal sealed partial class GecitArazisi
    {
        internal enum Ortam { Koru, Kale, Ocak, Ova, Guz, Sis, Mabet, Kuyu, Derinlik, Kule, Muhur, Meydan, Hisar, Baskin, Av, Sancak, Anit, Akin, Yemin, Destan, Nobet }
        readonly System.Random rnd = new System.Random(6143);
        readonly List<Vector3> v = new List<Vector3>(21000);
        readonly List<Color32> renk = new List<Color32>(21000);
        readonly List<int> uc = new List<int>(84000);
        readonly Color tas = new Color(.165f,.155f,.132f,.5f);
        readonly Color yosun = new Color(.078f,.097f,.037f,.5f);
        readonly Color kabuk = new Color(.068f,.041f,.021f,.5f);
        readonly Color altin = new Color(.43f,.219f,.043f,.5f);
        readonly Color ates = new Color(1f,.24f,.028f,1f);
        readonly Ortam ortam;
        internal static Ortam Sec(string kip, bool kurt, int bolge, bool boss)
        {
            if (kurt || kip=="worm") return Ortam.Koru;
            if (kip=="stage") return bolge switch {
                1=>Ortam.Ova, 2=>Ortam.Ocak, 3=>Ortam.Guz, 4=>Ortam.Sis, _=>Ortam.Kale
            };
            return kip switch {
                "nobet" => Ortam.Nobet, "rift" => Ortam.Mabet,
                "well" => Ortam.Kuyu, "depth" => Ortam.Derinlik,
                "kule" => Ortam.Kule, "seal" => Ortam.Muhur,
                "clanboss" => Ortam.Av, "baskin" => Ortam.Baskin,
                "arena" or "live" or "duel" or "pk" => Ortam.Meydan,
                "siege" or "feud" => Ortam.Hisar, "banner" => Ortam.Sancak,
                "anit" => Ortam.Anit, "akin" => Ortam.Akin,
                "yemin" => Ortam.Yemin, "destan" => Ortam.Destan,
                _ => Ortam.Kale
            };
        }
        bool Orman => ortam==Ortam.Koru || ortam==Ortam.Guz || ortam==Ortam.Sis || ortam==Ortam.Ova || ortam==Ortam.Av || ortam==Ortam.Akin;
        float R(float ilk,float son) => Mathf.Lerp(ilk,son,(float)rnd.NextDouble());
        static Vector3 Yon(float aci) => new Vector3(Mathf.Cos(aci),0,Mathf.Sin(aci));
        static Color Ton(Color c,float k) => new Color(c.r*k,c.g*k,c.b*k,c.a);

        readonly bool kizil,son;
        internal GecitArazisi(Ortam tip,bool ocak=false,bool bolgeBossu=false)
        { ortam=tip; kizil=ocak; son=bolgeBossu; }

        int Ekle(Vector3 p,Color c) { v.Add(p); renk.Add(c); return v.Count-1; }
        void Uc(int a,int b,int c) { uc.Add(a); uc.Add(b); uc.Add(c); }
        void Dort(int a,int b,int c,int d) { Uc(a,b,c); Uc(a,c,d); }

        // Dairesel kesitli gövdeler, taş basamaklar ve düzensiz kaya katları.
        void Kat(Vector3 p,float taban,float tepe,float boy,Color c,int n,float asinma=0,float ez=1)
        {
            int ilk=v.Count;
            for(int i=0;i<n;i++)
            {
                var yon=Yon(i*Mathf.PI*2/n);
                yon.z*=ez;
                float k=1+R(-asinma,asinma);
                Ekle(p+taban*k*yon,Ton(c,.61f*k));
                Ekle(p+tepe*k*yon+Vector3.up*boy*(1+R(-asinma,asinma)*.5f),Ton(c,k));
            }
            int merkez=Ekle(p+boy*Vector3.up,Ton(c,1.08f));
            for(int i=0;i<n;i++)
            {
                int a=ilk+2*i,b=ilk+2*((i+1)%n);
                Dort(a,a+1,b+1,b);
                Uc(merkez,b+1,a+1);
            }
        }

        // Sütunlar arasındaki billurlar. Aynı arazi ağında, ayrı ışık ya da
        // saydam geçiş gerektirmeyen koyu dip, kırık yüz ve parlak kesitler.
        void Billur(Vector3 p,float h,int sira)
        {
            const int n=5;
            var egim=Yon(sira*2.38f)*h*.10f;
            var zirve=p+Vector3.up*h+egim;
            int ilk=v.Count;
            var dip=new Color(.025f,.046f,.081f,.78f);
            var acik=new Color(.115f,.38f,.52f,.78f);
            for(int i=0;i<n;i++)
            {
                var yon=Yon(i*Mathf.PI*2/n+sira);
                // Aynı çevrimde iki örnek. Diğer arazi öğelerinin yerini koru.
                float r=R(.29f,.42f), kesim=R(.63f,.83f);
                Ekle(p+r*yon,dip);
                Ekle(p+egim*kesim+r*.71f*yon+Vector3.up*(h*kesim),Ton(acik,.85f));
            }
            for(int i=0;i<n;i++)
            {
                int a=ilk+2*i,b=ilk+2*((i+1)%n);
                var ton=Ton(acik,.38f+.17f*((i*3+sira)%5));
                int l=Ekle(v[a+1],ton),r=Ekle(v[b+1],Ton(ton,.66f));
                Dort(a,l,r,b);
                int u=Ekle(zirve,Ton(acik,1.14f));
                Uc(u,b+1,Ekle(v[a+1],Ton(ton,1.31f)));
            }
        }

        void Kaya(Vector3 p,float r)
        {
            float h=r*R(.55f,1.28f);
            float ez=R(.65f,1.2f);
            int ilk=v.Count;
            var c=Ton(tas,R(.48f,.95f));
            var ust=Orman ? Color.Lerp(c,yosun,R(.18f,.78f)) : c;
            const int n=9;
            for(int i=0;i<n;i++)
            {
                var t=Yon((i+R(-.26f,.26f))*(2*Mathf.PI/n))*r*R(.79f,1.13f);
                t.z*=ez;
                Ekle(p+t-Vector3.up*.3f,Ton(c,.3f));
                Ekle(p+t*R(.73f,1.04f)+Vector3.up*h*R(.35f,.73f),Ton(c,R(.48f,1)));
                Ekle(p+t*R(.27f,.66f)+Vector3.up*h*R(.78f,1.05f),ust);
            }
            int orta=Ekle(p+Vector3.up*h*1.1f,ust);
            for(int i=0;i<n;i++)
            {
                int a=ilk+i*3,b=ilk+((i+1)%n)*3;
                Dort(a,a+1,b+1,b); Dort(a+1,a+2,b+2,b+1); Uc(orta,b+2,a+2);
            }
        }

        void Cam(Vector3 p,float h)
        {
            Kat(p,h*.036f,.035f,h*.92f,kabuk,7,.12f);
            var ton=Ton(ortam==Ortam.Guz ? new Color(.32f,.059f,.012f,.5f) :
                new Color(.021f,.068f,.044f,.5f),R(.62f,1.4f));
            float bas=R(.14f,.34f);
            for(int i=0;i<8;i++)
            {
                float a=i/8f;
                var kok=p+Vector3.up*h*Mathf.Lerp(bas,.96f,a);
                int n=9-i/3;
                for(int j=0;j<n;j++)
                {
                    var yon=Yon(j*6.283185f/n+i*1.8f);
                    float boy=R(.127f,.222f)*h*(1-.81f*a);
                    var en=Vector3.Cross(yon,Vector3.up)*boy*.48f;
                    var tip=kok+yon*boy-Vector3.up*boy*R(.16f,.44f);
                    var omuz=Vector3.Lerp(kok,tip,.68f);
                    float z=R(.48f,1.17f);
                    var c=Ton(ton,z);
                    int k=Ekle(kok+Vector3.up*boy*.48f,Ton(c,.53f));
                    Ekle(omuz+en,Ton(c,.78f));
                    Ekle(tip,c);
                    Ekle(omuz-en,Ton(c,.78f));
                    Ekle(omuz+Vector3.up*boy*.26f,Ton(c,1.46f));
                    Uc(k,k+4,k+3); Uc(k,k+1,k+4); Uc(k+4,k+1,k+2); Uc(k+4,k+2,k+3);
                }
            }
        }

        void Sutun(Vector3 p,float h,bool mesale)
        {
            Color c=Ton(tas,.78f);
            Kat(p,.76f,.7f,.25f,c,8);
            Kat(p+Vector3.up*.24f,.67f,.54f,.31f,tas,8);
            int s=Mathf.Max(1,Mathf.RoundToInt(h/.65f));
            for(int i=0;i<s;i++)
            {
                var q=p+Vector3.up*(.55f+i*h/s);
                Kat(q,.48f,.455f,h/s-.013f,Ton(tas,R(.72f,1.08f)),8,.026f);
            }
            Vector3 t=p+Vector3.up*(h+.55f);
            Kat(t,.49f,.62f,.18f,c,8);
            Kat(t+Vector3.up*.18f,.62f,.6f,.09f,altin,8);
            Kat(t+Vector3.up*.27f,.63f,.66f,.18f,tas,8);
            if(!mesale)return;
            var kap=t+Vector3.up*.45f;
            Kat(kap,.26f,.5f,.27f,kabuk,12);
            Kat(kap+Vector3.up*.26f,.5f,.52f,.052f,altin,12);
            for(int j=0;j<9;j++)
                Kat(kap+Vector3.up*.3f+Yon(j*2.4f)*R(0,.29f),.126f,.012f,R(.21f,.73f),ates,5,.32f);
        }

        void Ot(Vector3 p,float h)
        {
            for(int k=0;k<7;k++)
            {
                var yon=Yon(R(0,6.283f));
                var z=Vector3.Cross(yon,Vector3.up)*.026f;
                var alt=p+yon*R(.04f,.17f);
                var u=Ton(yosun,R(.44f,1.25f));
                int a=Ekle(alt+z,Ton(u,.21f));
                Ekle(alt-z,Ton(u,.21f));
                Ekle(alt+yon*R(.08f,.25f)+Vector3.up*h*R(.38f,1.1f),u);
                Uc(a,a+1,a+2);
            }
        }

        // Yıkık siperler. Dış köşeler ve eğimli taş pahları ayrı normal taşır.
        void Sur(Vector3 merkez, float aci, int yon)
        {
            Vector3 en=Yon(aci)*yon, dik=Yon(aci+Mathf.PI*.5f), up=Vector3.up;
            void Blok(Vector3 p,float w,float d,float h,Color taban)
            {
                float pah=Mathf.Min(.052f,Mathf.Min(h,w)*.22f);
                Vector3 Once(int j,float boy,float kir)
                {
                    float a=(w*.5f-kir), b=d*.5f-kir;
                    return p + (j<2?en:-en)*a + (j%3==0?dik:-dik)*b + up*boy;
                }
                Vector3 prev=Once(3,0,0), ust=Once(3,h-pah,0), kose=Once(3,h,pah);
                for(int j=0;j<4;j++)
                {
                    var alt=Once(j,0,0);var omuz=Once(j,h-pah,0);var tepe=Once(j,h,pah);
                    int n=Ekle(prev,Ton(taban,.43f));
                    Ekle(alt,Ton(taban,.47f)); Ekle(omuz,Ton(taban,.91f)); Ekle(ust,taban);
                    Ekle(ust,taban); Ekle(omuz,taban); Ekle(tepe,Ton(taban,1.23f)); Ekle(kose,Ton(taban,1.22f));
                    Ekle(kose,taban); Ekle(tepe,taban); Ekle(p+up*h,Ton(taban,1.12f));
                    if(yon>0){Dort(n,n+1,n+2,n+3);Dort(n+4,n+5,n+6,n+7);Uc(n+8,n+9,n+10);}
                    else{Dort(n+3,n+2,n+1,n);Dort(n+7,n+6,n+5,n+4);Uc(n+10,n+9,n+8);}
                    prev=alt;ust=omuz;kose=tepe;
                }
            }
            for(int j=0;j<5;j++)
            {
                for(int i=0;i<7;i++)
                {
                    if(j>0 && j*.53f>1.98f-.55f*Mathf.Abs(i-3)+R(-.36f,.31f))continue;
                    Vector3 p=merkez+en*((i-3)*.74f+(j%2)*.27f)+up*(j*.363f-.055f);
                    Blok(p+dik*R(-.051f,.032f),.728f,R(.58f,.72f),.352f,Ton(tas,R(.67f,1.31f)));
                }
            }
            for(int j=0;j<6;j++)
                Blok(merkez+up*(j*.362f-.03f),j==5?1.04f:.88f,j==5?1.12f:.94f,.352f,Ton(tas,R(.91f,1.26f)));
            var azul=kizil?new Color(.28f,.027f,.018f,.5f):new Color(.025f,.072f,.184f,.5f);
            Vector3 asta=merkez+up*1.94f+dik*.523f;
            Blok(asta+up*.04f,.93f,.069f,.061f,altin);
            for(int i=0;i<=12;i++)
            {
                float x=i/6f-1;
                Vector3 kok=asta+en*x*.36f+dik*(.022f+.023f*Mathf.Cos(x*10));
                Vector3 uc=kok-up*(1.06f+.30f*Mathf.Abs(x)) + dik*(.075f+.051f*Mathf.Sin(x*8));
                int n=Ekle(kok+up*.053f,azul);
                Ekle(uc,i==0||i==12?altin:Ton(azul,.69f)); Ekle(uc-up*.042f,altin);
                if(i==0)continue;
                Dort(n-3,n-2,n+1,n);Dort(n-2,n-1,n+2,n+1);
            }
            Vector3 arma=asta-up*.45f+dik*.17f;
            for(int i=0;i<8;i++)
            {
                float a=i*Mathf.PI/4;
                Vector3 UcYon(float t)=>up*Mathf.Cos(t)+en*Mathf.Sin(t);
                int n=Ekle(arma+UcYon(a-.393f)*.087f,altin);
                Ekle(arma+UcYon(a)*(i%2==0?.256f:.17f),altin);
                Ekle(arma+UcYon(a+.393f)*.087f,altin); Ekle(arma,Ton(altin,.62f));
                Dort(n,n+1,n+2,n+3);
            }
            for(int i=0;i<32;i++)
            {
                var q=merkez+en*R(-2.4f,2.4f)+dik*R(.55f,1.18f);
                Kaya(q,R(.075f,.295f));
                Ot(q,R(.13f,.39f));
            }
        }

        internal Mesh Kur(int kayaSayisi)
        {
            for(int i=0;i<4;i++) Ekle(new Vector3(i<2?-50:50,0,i==1||i==2?50:-50),Color.clear);
            Dort(0,1,2,3);
            // Açık ön kenar, tepeden bakan kameranın arkasına uzun nesne gelmesini engeller.
            for(int i=0;i<kayaSayisi*3;i++)
            {
                var p=Yon(R(-1f,2.36f))*R(8.7f,16.4f);
                Kaya(p,R(.62f,2.34f));
            }
            for(int i=0;i<160;i++)
            {
                var p=Yon(R(0,6.283f))*R(5.8f,10.4f);
                Kaya(p,R(.075f,.53f));
            }
            if(Orman)
            {
                for(int i=0;i<(ortam==Ortam.Ova ? 14:53);i++)
                    Cam(Yon(R(-1.1f,2.45f))*R(10.2f,21f),R(5f,11.4f));
                for(int i=0;i<270;i++) Ot(Yon(R(0,6.283f))*R(4.9f,10.2f),R(.11f,.62f));
            }
            else
            {
                if (ortam==Ortam.Mabet)
                    for(int i=0;i<27;i++)
                    {
                        var pos=Yon(R(-1.2f,2.6f))*R(8.2f,11f);
                        Billur(pos,R(1.28f,3.15f),i);
                    }
                for(int i=0;i<13;i++)
                    Sutun(Yon(-.93f+i*.2618f)*12.65f,R(4,8),i%3==0);
            }
            foreach(float aci in new[]{-.37f,.18f,1.43f,1.98f})
                Sutun(Yon(aci)*8.6f,aci>0 && aci<1.6f ? 1.02f : 3.38f,true);
            if(ortam is Ortam.Ova or Ortam.Kale or Ortam.Hisar or Ortam.Sancak or Ortam.Anit)
            {
                Sur(new Vector3(1.36f,0,6.01f),2.12f,1);
                Sur(new Vector3(6.63f,0,-2.51f),2.18f,-1);
            }
            Ufuk();
            var ag=new Mesh { name="Korant · "+ortam };
            if(v.Count>65535) ag.indexFormat=IndexFormat.UInt32;
            ag.SetVertices(v); ag.SetColors(renk); ag.SetTriangles(uc,0);
            ag.RecalculateNormals(); ag.RecalculateBounds();
            ag.UploadMeshData(true);
            return ag;
        }
    }
}
