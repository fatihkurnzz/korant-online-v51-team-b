using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    // Savaş kimliğindeki club, axe ve scythe için avuç merkezli, metre ölçekli ağlar.
    static class DusmanSilahi
    {
        public static Mesh Olustur(string tur,string taban=null)
        {
            var v=new List<Vector3>();
            bool olu=tur=="oluAsa";
            var t=new List<int>[tur=="staff" || olu?5:4];
            for(int i=0;i<t.Length;i++)t[i]=new List<int>();
            void Yuz(Vector3 a,Vector3 b,Vector3 c,int m)
            {
                if(Vector3.Cross(b-a,c-a).sqrMagnitude<1e-15f)return;
                int k=v.Count;
                v.Add(a); v.Add(b); v.Add(c);
                t[m].Add(k);t[m].Add(k+1);t[m].Add(k+2);
            }
            void Dort(Vector3 a,Vector3 b,Vector3 c,Vector3 d,int m)
            {
                Yuz(a,b,c,m);Yuz(a,c,d,m);
            }
            void Sap(float y0,float r0,float y1,float r1,int boya)
            {
                // Kesit içindeki komşu yüzler aynı normali kullanır.
                // Bilezik pahını ve omuzları ayrı kesitte keskin tut.
                const int n=16;
                int ilk=v.Count;
                int k0=r0>0?n:1, k1=r1>0?n:1;
                void Halka(float y,float r,int sayi)
                {
                    for(int j=0;j<sayi;j++)
                    {
                        float aci=2*j*Mathf.PI/n;
                        v.Add(new Vector3(Mathf.Cos(aci)*r,y,Mathf.Sin(aci)*r));
                    }
                }
                Halka(y0,r0,k0);Halka(y1,r1,k1);
                var dst=t[boya];
                for(int j=0;j<n;j++)
                {
                    int u=ilk+j%k0,w=ilk+(j+1)%k0;
                    int a=ilk+k0+j%k1,b=ilk+k0+(j+1)%k1;
                    if(a!=b){dst.Add(u);dst.Add(a);dst.Add(b);}
                    if(u!=w){dst.Add(u);dst.Add(b);dst.Add(w);}
                }
            }
            bool topuz=tur=="club" || tur=="mace", uzun=tur=="scythe", asa=tur=="staff" || olu;
            bool mizrak=tur=="spear";
            bool ciftBalta=tur=="agirBalta";
            if(ciftBalta)tur="axe";
            // Katalogdaki çift elli baltalar aynı kavrama uzunluğunu paylaşır.
            // Kademe 1'de iki farklı demir var. Yalnız kademeye göre seçme.
            bool kutuk=taban=="w:axe2:1", bicki=taban=="w:axe2:1:1";
            bool ikiz=taban=="w:axe2:2", buyuk=taban=="w:axe2:3", yassi=taban=="w:axe2:4";
            bool kemik=taban=="w:axe2:5", satir=taban=="w:axe2:6", yalman=taban=="w:axe2:7";
            bool tekAgiz=kutuk || bicki || satir || yalman;
            float dip=asa?-.51f:mizrak?-.42f:uzun?-.29f:ciftBalta?-.342f:-.155f;
            float h=tur=="kazma"?.49f:asa?.91f:mizrak?.976f:uzun?1.03f:topuz?.57f:.69f;
            void TasBalta()
            {
                // F11. Çakmaktaşının küt sırtı ve yontulmuş tek ağzı.
                // Sapın kavrama ekseni ve temas uzaklığı sabit.
                var hat=new (float x,float y,float z)[]{
                    (-.109f,-.024f,.018f),(-.086f,-.05f,.026f),(-.021f,-.048f,.031f),
                    (.053f,-.052f,.035f),(.098f,-.072f,.029f),(.149f,-.119f,.019f),
                    (.179f,-.136f,.008f),(.196f,-.107f,.004f),(.203f,-.068f,.003f),
                    (.213f,-.032f,.002f),(.211f,.007f,.003f),(.218f,.039f,.002f),
                    (.202f,.077f,.003f),(.184f,.117f,.005f),(.17f,.133f,.006f),
                    (.134f,.105f,.019f),(.096f,.089f,.026f),(.056f,.065f,.03f),
                    (.007f,.054f,.033f),(-.033f,.049f,.03f),(-.073f,.042f,.026f),
                    (-.096f,.025f,.019f),(-.115f,.004f,.017f)};
                Vector3 Tas(int i,int taraf,int s)
                {
                    var (x,y,z)=hat[i%hat.Length];
                    float k=s==0?1:s==1?.79f:.43f;
                    float r=s==0?z:s==1?z*.53f+.017f+(i*7%5)*.0015f:.039f+(i*11%7)*.001f;
                    return new Vector3(.051f+(x-.051f)*k,h+y*k,taraf*r);
                }
                for(int i=0;i<hat.Length;i++)
                {
                    int j=(i+1)%hat.Length;
                    Dort(Tas(i,-1,0),Tas(j,-1,0),Tas(j,1,0),Tas(i,1,0),i>=6&&i<14?0:1);
                    for(int k=0;k<2;k++)
                    {
                        int m=k==0 && i>=6 && i<14?0:1;
                        Dort(Tas(i,1,k),Tas(j,1,k),Tas(j,1,k+1),Tas(i,1,k+1),m);
                        Dort(Tas(i,-1,k),Tas(i,-1,k+1),Tas(j,-1,k+1),Tas(j,-1,k),m);
                    }
                    Yuz(Tas(i,1,2),Tas(j,1,2),new Vector3(.051f,h,.048f),1);
                    Yuz(Tas(i,-1,2),new Vector3(.051f,h,-.048f),Tas(j,-1,2),1);
                }
                Sap(-.176f,0,-.169f,.036f,3);
                Sap(-.169f,.036f,-.121f,.025f,3);
                Sap(-.121f,.025f,.14f,.022f,3);
                Sap(.14f,.022f,h-.114f,.029f,3);
                Sap(h-.114f,.029f,h-.084f,.043f,3);
                Sap(h-.084f,.043f,h+.085f,.044f,3);
                Sap(h+.085f,.044f,h+.101f,.034f,3);
                Sap(h+.101f,.034f,h+.103f,0,2);
                for(int i=0;i<6;i++)
                {
                    float y=h+(i>=3?.059f:-.104f)+(i%3)*.012f;
                    Sap(y,.035f,y+.004f,.048f,2);
                    Sap(y+.004f,.048f,y+.01f,.046f,2);
                    Sap(y+.01f,.046f,y+.012f,.036f,2);
                }
                for(int s=-1;s<=1;s+=2)
                for(int k=-1;k<=1;k+=2)
                {
                    Vector3 Bag(float f,float bord,float d=0)
                    {
                        float x=k*(f-.5f)*.095f+bord*.011f;
                        float z=.051f-.029f*Mathf.Pow(2*f-1,4)+(k==1?.007f:0);
                        return new Vector3(x,h-.084f+.161f*f,s*(z-d));
                    }
                    for(int i=0;i<12;i++)
                    {
                        float a=i/12f,b=(i+1)/12f;
                        Dort(Bag(a,-s),Bag(a,s),Bag(b,s),Bag(b,-s),2);
                        Dort(Bag(a,s),Bag(a,s,.005f),Bag(b,s,.005f),Bag(b,s),3);
                        Dort(Bag(a,-s),Bag(b,-s),Bag(b,-s,.005f),Bag(a,-s,.005f),3);
                        Dort(Bag(a,-s,.005f),Bag(b,-s,.005f),Bag(b,s,.005f),Bag(a,s,.005f),3);
                    }
                }
            }
            // F10 ve F16–19. Yerel y ekseni avuç ortasından geçer.
            // Tokmağın başı sapı kesen tek bir yatay torna yüzeyidir.
            void Profil(params (float y,float r,int m)[] p)
            {
                for(int i=1;i<p.Length;i++)Sap(p[i-1].y,p[i-1].r,p[i].y,p[i].r,p[i].m);
            }
            void Kayis(float alt,float ust,float r,int adet)
            {
                for(int j=0;j<adet;j++)
                {
                    float y=Mathf.Lerp(alt,ust,(float)j/adet);
                    float b=Mathf.Lerp(alt,ust,(float)(j+1)/adet);
                    Profil((y,r-.003f,3),(y+.003f,r,3),(b-.002f,r,3),(b,r-.003f,3));
                }
            }
            void Talim()
            {
                bool miz=tur=="kisaMizrak";
                float dipY=miz?-.42f:-.51f;
                Profil((dipY,0,2),(dipY,.023f,2),(dipY+.008f,.026f,2),(dipY+.09f,.023f,2),
                    (dipY+.095f,.018f,2),(.914f,.02f,3));
                Kayis(miz?-.31f:-.15f,.167f,.025f,miz?16:11);
                if(!miz)
                {
                    Profil((.907f,.019f,3),(.916f,.029f,2),(.926f,.029f,1),(.933f,.025f,2),
                        (1.006f,.027f,2),(1.012f,.024f,1),(1.016f,0,2));
                    return;
                }
                Kayis(.771f,.87f,.026f,5);
                Profil((.87f,.021f,3),(.875f,.032f,1),(.893f,.032f,0),(.914f,.026f,1),
                    (.95f,.016f,1),(.957f,0,0));
                // Dört yüzlü sivri uç, merkezde sırt, iki yanda bilenmiş ağız.
                for(int s=-1;s<=1;s+=2)
                {
                    var a=new Vector3(0,.91f,.019f*s);
                    var b=new Vector3(.057f*s,.984f,0);
                    var c=new Vector3(0,1.18f,0);
                    var d=new Vector3(0,1.004f,.021f*s);
                    var e=new Vector3(-.057f*s,.984f,0);
                    Yuz(a,b,d,1);Yuz(b,c,d,0);Yuz(c,e,d,1);Yuz(e,a,d,0);
                    Yuz(a,-Vector3.forward*(.038f*s)+a,b,1);
                }
            }
            void AgacTopuz(bool buyuk)
            {
                float dipY=buyuk?-.197f:-.165f;
                Profil((dipY,0,3),(dipY,.028f,2),(dipY+.012f,.033f,1),(dipY+.038f,.032f,1),
                    (dipY+.051f,.023f,2),(.186f,.021f,3),(.29f,.026f,3));
                Kayis(dipY+.054f,.18f,.028f,12);
                if(buyuk)
                {
                    Profil((.29f,.026f,3),(.472f,.029f,3),(.485f,.036f,2),(.737f,.028f,3),(.74f,0,2));
                    int ilk=v.Count;
                    Profil((-.204f,0,3),(-.204f,.095f,3),(-.196f,.11f,3),
                        (-.142f,.11f,3),(-.138f,.117f,0),(-.107f,.117f,1),(-.104f,.11f,0),
                        (.104f,.11f,3),(.107f,.117f,0),(.138f,.117f,1),(.142f,.11f,0),
                        (.196f,.11f,3),(.204f,.095f,3),(.204f,0,3));
                    for(int k=ilk;k<v.Count;k++)
                    {
                        var a=v[k];
                        v[k]=new Vector3(a.y,.615f-a.x,a.z);
                    }
                    return;
                }
                Profil((.29f,.026f,3),(.418f,.061f,3),(.447f,.072f,3),(.69f,.077f,3),
                    (.709f,.068f,3),(.711f,0,3));
                for(int i=0;i<3;i++)
                {
                    float y=.449f+.089f*i;
                    float r=.08f+.002f*i;
                    Profil((y,.07f,1),(y+.004f,r,0),(y+.047f,r,1),(y+.052f,.07f,0));
                    for(int j=0;j<8;j++)
                    {
                        float aci=j*Mathf.PI/4;
                        var u=new Vector3(Mathf.Cos(aci),0,Mathf.Sin(aci));
                        var a=Vector3.Cross(u,Vector3.up)*.009f;
                        var b=Vector3.up*.009f;
                        var p=u*(r-.001f)+Vector3.up*(y+.025f);
                        var k=p+u*.007f;
                        Yuz(p+b,p+a,k,0);Yuz(p+a,p-b,k,0);Yuz(p-b,p-a,k,0);Yuz(p-a,p+b,k,0);
                    }
                }
            }
            void Tirpan()
            {
                Profil((-.17f,0,1),(-.17f,.031f,1),(-.14f,.031f,1),(-.13f,.023f,2),
                    (.277f,.023f,3),(.282f,.031f,1),(.306f,.031f,1),(.311f,.024f,1),
                    (.546f,.029f,3),(.553f,.037f,1),(.673f,.039f,1),(.68f,.026f,2),(.68f,0,3));
                Kayis(-.125f,.235f,.028f,13);
                const int n=16;
                Vector3 Kil(int i,int s)
                {
                    float f=(float)i/n,k=1-f*f;
                    float y=.617f-.205f*f*f;
                    return new Vector3(.018f+.426f*f,
                        y+(s==0?-.055f:s==2?.041f:-.023f)*k,(s==1?.018f:s==3?-.018f:0)*k);
                }
                for(int i=0;i<n;i++)
                for(int j=0;j<4;j++)
                    Dort(Kil(i,j),Kil(i+1,j),Kil(i+1,(j+1)%4),Kil(i,(j+1)%4),j==0||j==3?0:1);
            }
            // Öcü. Kısa sap ve serbest uç aynı dört malzemeyi kullanır.
            if(tur=="zincir")
            {
                for(int halka=0;halka<6;halka++)
                {
                    float y=.022f+halka*.04f;
                    Vector3 yatay=halka%2==0?Vector3.right:Vector3.forward;
                    Vector3 yan=Vector3.Cross(yatay,Vector3.up);
                    Vector3 Nokta(int i,int j)
                    {
                        float a=i*Mathf.PI/6,b=j*Mathf.PI/3;
                        var radyal=yatay*Mathf.Cos(a)+Vector3.up*Mathf.Sin(a);
                        return Vector3.up*(y+.009f*Mathf.Sin(a))+radyal*(.018f+.005f*Mathf.Cos(b))+yan*(.005f*Mathf.Sin(b));
                    }
                    for(int i=0;i<12;i++)
                    for(int j=0;j<6;j++)
                        Dort(Nokta(i,j),Nokta(i+1,j),Nokta(i+1,j+1),Nokta(i,j+1),1);
                }
                Sap(.24f,.018f,.258f,.035f,2);
                Sap(.258f,.035f,.29f,.076f,1);
                Sap(.29f,.076f,.31f,.085f,1);
                Sap(.31f,.085f,.335f,.085f,2);
                Sap(.335f,.085f,.355f,.076f,1);
                Sap(.355f,.076f,.39f,.034f,1);
                Sap(.39f,.034f,.443f,0,0);
                for(int i=0;i<8;i++)
                {
                    float a=i*Mathf.PI/4;
                    var yon=new Vector3(Mathf.Cos(a),i%2==0?.18f:-.18f,Mathf.Sin(a)).normalized;
                    var tabanMerkezi=Vector3.up*.3225f+yon*.072f;
                    var en=Vector3.Cross(yon,Vector3.up).normalized*.021f;
                    var boy=Vector3.Cross(yon,en);
                    Vector3 Dip(int k) => tabanMerkezi+en*Mathf.Cos(k*Mathf.PI/3)+boy*Mathf.Sin(k*Mathf.PI/3);
                    for(int j=0;j<6;j++)Yuz(Dip(j),Dip(j+1),tabanMerkezi+yon*.067f,0);
                }
            }
            else if(tur=="tasBalta")TasBalta();
            else if(tur=="talim" || tur=="kisaMizrak")Talim();
            else if(tur=="agacTopuz" || tur=="buyukTokmak")AgacTopuz(tur=="buyukTokmak");
            else if(tur=="sertTirpan")Tirpan();
            else Metal();
            void Metal()
            {
                Sap(dip-.047f,0,dip,.039f,2);
                Sap(dip,.039f,dip+.021f,.026f,1);
                Sap(dip+.021f,.026f,.121f,.021f,3);
                Sap(.121f,.021f,.132f,.032f,2);
                Sap(.132f,.032f,.158f,.032f,1);
                Sap(.158f,.032f,.17f,.023f,2);
                if(tur=="zincirSap")
                {
                    Sap(.17f,.023f,.36f,.027f,3);
                    Sap(.36f,.027f,.37f,.038f,2);
                    Sap(.37f,.038f,.397f,.038f,1);
                    Sap(.397f,.038f,.41f,0,2);
                    return;
                }
                // Sapın tunç boğumları ve kabza sargısı gövdenin bir parçası.
                for(int i=0;i<6;i++)
                {
                    float y=.17f+(h-.28f)*i/6;
                    float son=.17f+(h-.28f)*(i+1)/6;
                    float r=.023f+.007f*i/6;
                    int m=i%3==0?2:1;
                    Sap(y,r,y+.004f,r+.004f,m);
                    Sap(y+.004f,r+.004f,y+.011f,r+.004f,m);
                    Sap(y+.011f,r+.004f,y+.014f,r,m);
                    Sap(y+.014f,r,son,.023f+.007f*(i+1)/6,3);
                }
                Sap(h-.11f,.03f,h-.084f,.048f,2);
                if(olu)
                {
                    Sap(h-.084f,.048f,h+.04f,.028f,3);
                    // Kemik yüz, derin göz çukurları ve yeşil gözler.
                    void Kemik(Vector3 c,Vector3 e,int boya)
                    {
                        Vector3 Kesit(int i,int j)
                        {
                            float a=i*Mathf.PI/6f,b=j*Mathf.PI/8f;
                            return c+Vector3.Scale(e,new Vector3(Mathf.Cos(a)*Mathf.Sin(b),Mathf.Cos(b),Mathf.Sin(a)*Mathf.Sin(b)));
                        }
                        for(int i=0;i<12;i++)
                        for(int j=0;j<8;j++)
                            Dort(Kesit(i,j),Kesit(i+1,j),Kesit(i+1,j+1),Kesit(i,j+1),boya);
                    }
                    var merkez=new Vector3(0,h+.097f,0);
                    Kemik(merkez,new Vector3(.105f,.114f,.092f),0);
                    Kemik(merkez+new Vector3(0,-.07f,.042f),new Vector3(.066f,.071f,.055f),0);
                    Kemik(merkez+new Vector3(0,-.047f,.096f),new Vector3(.014f,.021f,.01f),1);
                    for(int i=-1;i<=1;i+=2)
                    {
                        var goz=merkez+new Vector3(.044f*i,.002f,.075f);
                        Kemik(goz,new Vector3(.036f,.027f,.021f),1);
                        Kemik(goz+Vector3.forward*.02f,new Vector3(.012f,.009f,.007f),4);
                        Kemik(merkez+new Vector3(i*.072f,-.039f,.052f),new Vector3(.023f,.018f,.026f),0);
                        for(int k=0;k<3;k++)
                            Kemik(merkez+new Vector3(i*(.008f+.016f*k),-.108f,.08f-.005f*k),new Vector3(.007f,.029f,.009f),0);
                        // Kökü kalın ve ucu geriye kıvrılan iki boynuz.
                        Vector3 Boynuz(int k,int j)
                        {
                            float u=k/8f,a=j*Mathf.PI/5f;
                            float r=.037f*(1-u)*((k&1)==0?1:.90f);
                            return merkez+new Vector3(i*(.068f+.113f*u-.052f*u*u)+r*Mathf.Cos(a),
                                .049f+.17f*u,-.013f-.101f*u*u+r*Mathf.Sin(a));
                        }
                        for(int k=0;k<8;k++)
                        for(int j=0;j<10;j++)
                            Dort(Boynuz(k,j),Boynuz(k+1,j),Boynuz(k+1,j+1),Boynuz(k,j+1),k<2?2:0);
                    }
                    return;
                }
                if(asa)
                {
                    Sap(h-.084f,.048f,h-.038f,.037f,1);
                    Sap(h-.038f,.037f,h,.062f,2);
                    Sap(h,.062f,h+.018f,.079f,2);
                    Sap(h+.018f,.079f,h+.04f,.038f,1);
                    Sap(h+.04f,.038f,h+.13f,.08f,4);
                    Sap(h+.13f,.08f,h+.255f,0,4);
                }
                else if(mizrak)
                {
                    Sap(h-.084f,.048f,h-.052f,.029f,1);
                    Sap(h-.052f,.029f,h-.04f,.039f,2);
                    Sap(h-.04f,.039f,h+.015f,.026f,1);
                    Sap(h+.015f,.026f,h+.241f,0,0);
                }
                else if(topuz)
                {
                    Sap(h-.084f,.048f,h-.069f,.065f,2);
                    Sap(h-.069f,.065f,h-.043f,.074f,1);
                    Sap(h-.043f,.074f,h-.032f,.079f,2);
                    Sap(h-.032f,.079f,h+.034f,.078f,1);
                    Sap(h+.034f,.078f,h+.048f,.075f,2);
                    Sap(h+.048f,.075f,h+.079f,.064f,1);
                    Sap(h+.079f,.064f,h+.095f,.053f,2);
                    Sap(h+.095f,.053f,h+.102f,.034f,1);
                    Sap(h+.102f,.034f,h+.18f,0,0);
                }
                else
                {
                    Sap(h-.084f,.048f,h+.079f,.049f,1);
                    Sap(h+.079f,.049f,h+.096f,.043f,2);
                    if(tekAgiz || ikiz || yassi || kemik)
                    {
                        Sap(h+.096f,.043f,h+.106f,.034f,1);
                        Sap(h+.106f,.034f,h+.108f,0,2);
                    }
                    else Sap(h+.096f,.043f,h+(buyuk?.214f:.16f),0,0);
                }
                // Kesici ağız, omurga ve koyu yanaklar kapalı kesitlerle birleşir.
                void Kanat(int adet,(float mesafe,float alt,float sirt,float ust,float kalinlik)[] kesit)
                {
                    for(int j=0;j<adet;j++)
                    {
                        var r=Quaternion.Euler(0,360f*j/adet,0);
                        Vector3 Nokta(int i,int k)
                        {
                            var a=kesit[i];
                            float y=k==0?a.alt:k==2?a.ust:a.sirt;
                            return r*new Vector3(a.mesafe,h+y,k==1?a.kalinlik:k==3?-a.kalinlik:0);
                        }
                        for(int i=1;i<kesit.Length;i++)
                            for(int k=0;k<4;k++)
                                Dort(Nokta(i-1,k),Nokta(i,k),Nokta(i,(k+1)%4),Nokta(i-1,(k+1)%4),
                                    i==kesit.Length-1 ? 0 : i==1 ? 2 : 1);
                        int son=kesit.Length-1;
                        if(kesit[son].kalinlik>0f)
                            Dort(Nokta(son,0),Nokta(son,3),Nokta(son,2),Nokta(son,1),0);
                    }
                }
                // Hilalin dış hattı bilenmiş tek kenarla biter. İki yüzdeki sarı
                // sırma ve kök demiri aynı yüzeyin kesitleri, üst üste binen levha yok.
                void Hilal()
                {
                    const int n=24;
                    if(tekAgiz)
                    {
                        // Kör sırtta tokmak, satırda sivri kemik dişler.
                        void Sirt(float boy,float y,float r,float uc,float egim)
                        {
                            Vector3 Kos(int i,float x,float b,float yukari)
                            {
                                float a=Mathf.PI*(i+.5f)/4;
                                return new Vector3(-x,h+y+yukari+b*Mathf.Cos(a),b*Mathf.Sin(a));
                            }
                            for(int i=0;i<8;i++)
                            {
                                var a=Kos(i,.023f,r,0);
                                var b=Kos(i+1,.023f,r,0);
                                var c=Kos(i+1,boy,uc,egim);
                                var d=Kos(i,boy,uc,egim);
                                Dort(a,d,c,b,1);
                                Yuz(c,d,new Vector3(-boy,h+y+egim,0),0);
                            }
                        }
                        if(satir)
                            for(int i=-1;i<=1;i++)Sirt(.118f-.018f*i*i,i*.044f,.022f,0,i*.032f);
                        else Sirt(kutuk?.118f:.091f,0,kutuk?.042f:.031f,bicki?.023f:.043f,0);
                    }
                    for(int kanat=tekAgiz?1:-1;kanat<=1;kanat+=2)
                    {
                        Vector3 P(int j,int k,int yuz)
                        {
                            float u=(2f*j-n)/n;
                            float a=Mathf.Abs(u);
                            float omurga=1f-a*a*.63f;
                            float yay=.224f-.082f*a*a-.009f*a*a*a*a;
                            float tel=.018f*Mathf.Cos(2*Mathf.PI*u)*(1-a*a)-.025f*a*a;
                            var (x,r,z)=k switch
                            {
                                0=>(.031f,.051f,.026f),
                                1=>(.064f,.057f,.031f),
                                2=>(.071f,.058f,.032f),
                                3=>(.082f,.061f,.025f),
                                4=>(.116f+tel*.68f,.088f,.022f),
                                5=>(.124f+tel*.68f,.099f,.022f),
                                6=>(yay*.798f,.143f,.017f),
                                7=>(yay*.832f,.151f,.015f),
                                8=>(yay*.885f,.162f,.013f),
                                _=>(yay,.183f,0f)
                            };
                            // Varyasyonları yalnız demirin dış kısmına uygula.
                            // İki yüz kesici ağızda tam aynı noktada birleşir.
                            float t=Mathf.Clamp01((k-2f)/7f);
                            float y=u*r*(u<0?1.055f:.98f);
                            if(kutuk || bicki)
                            {
                                x+=t*(bicki?-.006f:-.014f);
                                y+=t*(-.039f-.018f*u+(bicki?.016f*u*u:0));
                            }
                            else if(ikiz)y-=t*.022f*u;
                            else if(buyuk) { x+=.032f*t; y+=.038f*t*u; }
                            else if(yassi) { x+=.036f*t*u*u; y-=.014f*t*u; }
                            else if(kemik)x+=.012f*t*Mathf.Cos(3*Mathf.PI*u);
                            else if(satir)
                            {
                                x+=t*(.019f+.036f*u*u)-(k==9 && j%2==1?.011f:0);
                                y+=t*(.056f*u-.054f);
                            }
                            else if(yalman) { x+=t*(.033f-.041f*u); y+=t*(.061f*u+.019f); }
                            return new Vector3(kanat*x,h+.004f+y,kanat*yuz*z*omurga);
                        }
                        for(int k=0;k<9;k++)
                        {
                            int m=k==8?0:k==1||k==4||k==6?2:1;
                            if(kemik && k>1)m=k==4 || k==6?2:0;
                            if((kutuk || bicki) && k>1 && k<8)m=1;
                            for(int j=0;j<n;j++)
                            {
                                Dort(P(j,k,1),P(j,k+1,1),P(j+1,k+1,1),P(j+1,k,1),m);
                                Dort(P(j,k,-1),P(j+1,k,-1),P(j+1,k+1,-1),P(j,k+1,-1),m);
                            }
                            Dort(P(0,k,-1),P(0,k+1,-1),P(0,k+1,1),P(0,k,1),2);
                            Dort(P(n,k,1),P(n,k+1,1),P(n,k+1,-1),P(n,k,-1),2);
                        }
                    }
                }
                if(asa) Kanat(4,new[]{
                    (.029f,-.054f,-.02f,.002f,.012f),(.069f,-.022f,.016f,.055f,.019f),
                    (.111f,.04f,.086f,.192f,.015f),(.125f,.172f,.208f,.238f,.009f),
                    (.129f,.26f,.26f,.26f,0f)});
                else if(mizrak) Kanat(2,new[]{
                    (.005f,-.018f,.005f,.252f,.024f),(.044f,-.028f,.023f,.163f,.016f),
                    (.064f,-.054f,.014f,.089f,.009f),(.078f,-.076f,.01f,.024f,0f)});
                else if(tur=="mace") Kanat(6,new[]{
                    (.031f,-.064f,.015f,.091f,.017f),(.082f,-.106f,.013f,.107f,.02f),
                    (.116f,-.083f,.01f,.079f,.013f),(.135f,-.061f,.009f,.047f,.003f)});
                else if(topuz) Kanat(6,new[]{
                    (.048f,-.067f,.004f,.072f,.021f),(.085f,-.079f,.007f,.083f,.027f),
                    (.096f,-.072f,.008f,.077f,.023f),(.107f,-.031f,.01f,.046f,.017f),
                    (.164f,.015f,.015f,.015f,0f)});
                else if(uzun) Kanat(1,new[]{
                    (.032f,-.055f,.02f,.072f,.028f),(.092f,-.064f,.048f,.122f,.029f),
                    (.18f,-.026f,.066f,.132f,.023f),(.29f,-.018f,.048f,.11f,.021f),
                    (.41f,-.046f,.007f,.064f,.014f),(.53f,-.1f,-.067f,-.019f,.008f),
                    (.66f,-.19f,-.19f,-.19f,0f)});
                else if(tur=="kazma") Kanat(2,new[]{
                    (.03f,-.039f,.002f,.055f,.032f),(.068f,-.036f,.004f,.046f,.029f),
                    (.119f,-.038f,-.007f,.026f,.019f),(.206f,-.06f,-.041f,-.02f,.012f),
                    (.281f,-.106f,-.099f,-.092f,.006f),(.315f,-.139f,-.139f,-.139f,0f)});
                else if(tur=="axe")Hilal();
                else Kanat(2,new[]{
                    (.03f,-.038f,.006f,.052f,.025f),(.082f,-.046f,.009f,.069f,.032f),
                    (.119f,-.086f,.008f,.094f,.026f),(.173f,-.136f,.007f,.127f,.016f),
                    (.205f,-.154f,.008f,.14f,0f)});
            }
            var mesh=new Mesh{name="Savaş "+tur,subMeshCount=t.Length};
            mesh.SetVertices(v);
            for(int i=0;i<t.Length;i++)mesh.SetTriangles(t[i],i,false);
            mesh.RecalculateNormals();mesh.RecalculateBounds();
            return mesh;
        }
    }
}
