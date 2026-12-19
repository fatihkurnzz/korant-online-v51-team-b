using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    // Aynı gövde ve silahı kullanan birlikler havuzda farklı siluetler taşır.
    // Uzunluklar kaynak GLB'nin Head bağ uzayında, metre cinsinden.
    static class DusmanBasligi
    {
        enum Bicim { Migfer, Boynuz, Tac, Ibik, Kanat, Kafatasi, BoynuzluTac, Sargi, Siper, Yele }
        readonly struct Tanim
        {
            public readonly Bicim bicim;
            public readonly float yukseklik;
            public readonly int dal;
            public readonly uint vurgu;
            public Tanim(Bicim b,float y,int n,uint renk)
            {
                bicim=b; yukseklik=y; dal=n; vurgu=renk;
            }
        }

        static Tanim Sec(string id) => id switch
        {
            "mob:black_guard" => new Tanim(Bicim.Siper,.052f,2,0x97553b),
            "mob:dark_knight" => new Tanim(Bicim.Boynuz,.141f,2,0x9e2118),
            "mob:dark_soldier" => new Tanim(Bicim.Migfer,.041f,0,0x865c38),
            "mob:death_knight" => new Tanim(Bicim.BoynuzluTac,.153f,5,0xdd3521),
            "mob:doom_knight" => new Tanim(Bicim.Kanat,.159f,3,0xc24128),
            "mob:doom_soldier" => new Tanim(Bicim.Ibik,.097f,4,0x953622),
            "mob:dread_knight" => new Tanim(Bicim.Boynuz,.115f,4,0xeda42f),
            "mob:erlik" => new Tanim(Bicim.Ibik,.073f,1,0xba311a),
            "mob:shadow_knight" => new Tanim(Bicim.Kanat,.126f,2,0x7e60b4),
            "mob:bugbear" => new Tanim(Bicim.Yele,.134f,2,0x483327),
            "mob:goblin_bouncer" => new Tanim(Bicim.Siper,.06f,2,0x9d5423),
            "mob:goblin_juggler" => new Tanim(Bicim.Ibik,.133f,5,0xc1462f),
            "mob:goblin_necromancer" => new Tanim(Bicim.BoynuzluTac,.158f,3,0x83d944),
            "mob:hobgoblin" => new Tanim(Bicim.Migfer,.082f,1,0xc37842),
            "mob:kobold" => new Tanim(Bicim.Sargi,.067f,3,0x963c26),
            "mob:half_troll_captain" => new Tanim(Bicim.Kanat,.143f,3,0x944e32),
            "mob:half_troll_warrior" => new Tanim(Bicim.Sargi,.048f,2,0x8a3c29),
            "mob:troll_berserker" => new Tanim(Bicim.Ibik,.174f,6,0x9d281d),
            "mob:troll_captain" => new Tanim(Bicim.Migfer,.105f,3,0xb77d39),
            "mob:troll_king" => new Tanim(Bicim.Tac,.245f,7,0xf2a941),
            "mob:troll_shaman" => new Tanim(Bicim.Kafatasi,.183f,2,0xefa52b),
            "mob:troll_warrior" => new Tanim(Bicim.Siper,.054f,2,0xac5b3c),
            "mob:troll_witch_doctor" => new Tanim(Bicim.BoynuzluTac,.203f,5,0xa4c852),
            // Trol ve Goblin kendi baş biçimlerini korur.
            _ => default
        };

        // İskelet ve klipler ortak. Parlak pirinç üstündeki kaynak
        // kabartmayı koru, deri ve sırmayı kimliğe göre ayır.
        internal static void Muhafiz(Transform model,string id,List<Material> olusanlar)
        {
            var (plaka,sirma,kor)=id switch
            {
                "mob:death_knight" => (0x625e62u,0xc2aa7eu,0x280400u),
                "mob:erlik" => (0x685f55u,0xb79966u,0x000000u),
                "mob:dark_knight" => (0x494849u,0xceaa70u,0x000000u),
                "mob:dark_soldier" => (0x948977u,0x807463u,0x000000u),
                "mob:doom_knight" => (0x483c39u,0xe4682du,0xfe4403u),
                "mob:doom_soldier" => (0x866760u,0xb28061u,0x420800u),
                "mob:dread_knight" => (0x4c4346u,0xd0ad6bu,0x000000u),
                "mob:shadow_knight" => (0x413c55u,0x998e8bu,0x422365u),
                _ => (0x484952u,0x989798u,0x000000u)
            };
            var shader=Resources.Load<Shader>("KorantArazi/KaraCelik");
            foreach(var r in model.GetComponentsInChildren<SkinnedMeshRenderer>(true))
            {
                if(!r.sharedMesh)continue;
                if(r.sharedMesh.name=="Kor_Pelerin")
                {
                    r.enabled=id is "mob:death_knight" or "mob:erlik" or "mob:dark_knight";
                    if(!r.enabled || !r.sharedMaterial)continue;
                    var kumas=new Material(r.sharedMaterial);
                    SavasMalzemeleri.RenkVer(kumas,Renk(id=="mob:dark_knight"?0x343448u:id=="mob:erlik"?0xaa7168u:0xe6a294u));
                    if(kumas.HasProperty("emissiveFactor"))kumas.SetColor("emissiveFactor",Color.black);
                    r.sharedMaterial=kumas;
                    olusanlar.Add(kumas);
                    continue;
                }
                var m=r.sharedMaterial;
                if(!shader || !shader.isSupported || !m || !m.HasProperty("baseColorTexture"))continue;
                var boya=new Material(shader){name="Kara çelik / "+id};
                boya.SetTexture("_BaseMap",m.GetTexture("baseColorTexture"));
                boya.SetTextureScale("_BaseMap",m.GetTextureScale("baseColorTexture"));
                boya.SetTextureOffset("_BaseMap",m.GetTextureOffset("baseColorTexture"));
                if(m.HasProperty("normalTexture"))boya.SetTexture("_BumpMap",m.GetTexture("normalTexture"));
                boya.SetColor("_BaseColor",Renk(plaka));
                boya.SetColor("_Fitil",Renk(sirma));
                boya.SetColor("_Kor",Renk(kor));
                r.sharedMaterial=boya;
                olusanlar.Add(boya);
            }
        }

        static Color32 Renk(uint rgb) => new Color32((byte)(rgb>>16),(byte)(rgb>>8),(byte)rgb,255);

        public static Mesh Tak(Transform bas,string id,string kaynak,List<Material> olusanlar)
        {
            var ayar=Sec(id);
            if(!bas || ayar.yukseklik<=0f)return null;
            bool insan=kaynak=="modeller/KaraMuhafiz.glb";
            bool trol=kaynak=="modeller/Trol.glb";
            float r=insan ? .126f : trol ? .145f : .152f;
            float y=insan ? .064f : trol ? .13f : .165f;
            float z=insan ? .008f : trol ? -.022f : .056f;
            var ust=new Vector3(0,y,z);
            var m=ayar.bicim;
            bool tac=m==Bicim.Tac || m==Bicim.BoynuzluTac;
            bool kemik=m==Bicim.Kafatasi;
            var ag=new Ag();
            var ileri=Vector3.forward;
            var yukari=Vector3.up;
            var sag=Vector3.right;
            float boy=ayar.yukseklik;
            bool kobold=id=="mob:kobold";
            bool kapuson=id=="mob:goblin_necromancer";
            if(m==Bicim.Yele)ag.Yele();
            else if(kapuson)ag.Kapuson(ust,r);
            else if(kobold)ag.Kobold();
            else
            {
                if(insan || m==Bicim.Migfer || m==Bicim.Ibik)
                {
                    // Çelik kubbe. Göz yarığını alnın altında, alın şeridinin önünde bırak.
                    ag.Kemer(ust,r,1.075f,new[]{-.12f,.19f,.536f,.784f,.983f,1.098f},
                        new[]{1.02f,1.003f,.921f,.737f,.449f,0f},0);
                }
                ag.Kemer(ust,r,1.081f,new[]{-.088f,-.047f,.034f,.277f,.319f,.339f},
                    new[]{.931f,1.071f,1.094f,1.067f,1.028f,.926f},m==Bicim.Sargi?2:1);
                if(insan)
                {
                    var c=ust+ileri*(r*1.018f)-yukari*(r*.469f);
                    ag.Kemer(c-ileri*r*.973f,r,1.038f,new[]{-.758f,-.585f,-.176f,.058f,.117f},
                        new[]{.359f,.741f,.958f,1.029f,.93f},0);
                    ag.Punta(c+ileri*.021f+yukari*r*.583f,-yukari*r*1.357f,r*.13f,ileri*.019f,1);
                    for(int i=-1;i<=1;i+=2)
                    {
                        var u=sag*i;
                        var a=c+ileri*.005f+u*.012f+yukari*.025f;
                        ag.Punta(a,u*(r*.822f)+yukari*.037f-ileri*.049f,.014f,ileri*.013f,2);
                        ag.Punta(a+yukari*.016f,u*(r*.986f)+yukari*.038f-ileri*.086f,.027f,ileri*.016f,0);
                        ag.Punta(ust+u*(r*.798f),-yukari*(r*1.21f)+ileri*.018f,r*.406f,u*.012f,0);
                        for(int j=1;j<=3;j++)
                        {
                            float x=j*.019f;
                            ag.Punta(c+u*x-ileri*(x*x*.5f/r),-yukari*.063f-ileri*.017f,.006f,ileri*.009f,1);
                        }
                    }
                }
                if(tac)
                {
                    for(int j=0;j<ayar.dal;j++)
                    {
                        float a=j*2f*Mathf.PI/ayar.dal;
                        var yon=new Vector3(Mathf.Sin(a),0,Mathf.Cos(a));
                        var c=ust+yon*(r*1.011f)+yukari*(r*.129f);
                        var d=yukari*(boy*(j==0?1.18f:j%2==0 ? .918f : .756f))+yon*(r*.399f);
                        ag.Punta(c,d,r*.247f,-yon*(r*.18f),1);
                        ag.Punta(c+yon*(r*.214f),d*.523f,r*.087f,yukari*.007f,2);
                    }
                }
                if(m==Bicim.Ibik || m==Bicim.Migfer)
                {
                    for(int j=0;j<ayar.dal;j++)
                    {
                        // Kök, kubbenin altına oturur. Eğrinin iki ucunda tüyleri
                        // kubbenin dışına çıkarmamak için kesit yüksekliğini izle.
                        float derinlik=.607f-1.21f*j/Mathf.Max(1,ayar.dal-1);
                        var c=ust+yukari*(r*(.874f-.471f*derinlik*derinlik))+ileri*(r*derinlik);
                        ag.Punta(c,yukari*(boy+r*.449f)-ileri*(boy*(.47f+.131f*j)),.039f,ileri*.036f,m==Bicim.Ibik?2:1);
                    }
                }
                if(kemik)
                {
                    var c=ust+ileri*r*.82f+yukari*r*.32f;
                    ag.Kemer(c,r*.598f,.849f,new[]{-.586f,-.384f,.071f,.617f,.787f,.896f},
                        new[]{.36f,.706f,1f,.879f,.596f,0},1);
                    for(int i=-1;i<=1;i+=2)
                    {
                        var a=c+sag*i*r*.217f+ileri*r*.416f;
                        ag.Punta(a-yukari*.031f,yukari*.07f,.025f,ileri*.001f,0);
                        ag.Punta(a+ileri*.018f,yukari*.019f,.011f,ileri*.001f,2);
                    }
                }
                for(int i=-1;i<=1;i+=2)
                {
                    var u=i*sag;
                    var a=ust+u*r*.846f+yukari*r*.204f;
                    if(m==Bicim.Boynuz || kemik || m==Bicim.BoynuzluTac)
                    {
                        int n=m==Bicim.Boynuz?ayar.dal/2:1;
                        for(int j=0;j<n;j++)
                            ag.Punta(a-ileri*r*.393f*j,u*r*(1.027f-.313f*j)+yukari*boy*(1.09f-.234f*j)-ileri*r*.237f,
                                r*(.326f-.077f*j),u*(r*.471f)-yukari*.016f,1);
                    }
                    if(m==Bicim.Kanat || m==Bicim.Siper)
                        for(int j=0;j<ayar.dal;j++)
                        {
                            float t=j/(float)ayar.dal;
                            ag.Punta(a-yukari*(r*t*.463f),u*(r*(.931f-.196f*t))+yukari*boy*(1.37f-t)-ileri*(.124f+.067f*t),
                                r*.225f,ileri*r*.274f,j==0?1:0);
                        }
                    if(m==Bicim.Sargi)
                        for(int j=0;j<ayar.dal;j++)
                            ag.Punta(a-ileri*r*.061f,-ileri*r*1.51f-yukari*boy*(1+j),r*.119f,u*r*.421f,2);
                }
                var tas=ust+ileri*r*1.11f;
                ag.Punta(tas-yukari*.017f,yukari*(tac ? .087f : .059f),.019f,ileri*.012f,2);
            }
            var nesne=new GameObject("Başlık "+id);
            nesne.transform.SetParent(bas,false);
            var sonuc=ag.Olustur(nesne.name);
            nesne.AddComponent<MeshFilter>().sharedMesh=sonuc;
            var sablon=SavasMalzemeleri.GovdeSablonu(null);
            Material Boya(uint renk,float metal)
            {
                var mal=SavasMalzemeleri.Boyali(sablon,Renk(renk),olusanlar);
                if(mal.HasProperty("_Metallic"))mal.SetFloat("_Metallic",metal);
                if(mal.HasProperty("_Smoothness"))mal.SetFloat("_Smoothness",.402f);
                return mal;
            }
            nesne.AddComponent<MeshRenderer>().sharedMaterials=m==Bicim.Yele
                ? new[]{Boya(0x2b211d,.012f),Boya(ayar.vurgu,.012f),Boya(0xdac19a,.026f)}
                : kapuson
                ? new[]{Boya(0x302737,.018f),Boya(0x675367,.04f),Boya(0x19151e,.01f)}
                : kobold
                ? new[]{Boya(0x2e1011,.04f),Boya(0xb9986f,.06f),Boya(0x80301f,.035f)}
                : new[]{
                Boya(0x37353d,.412f),Boya(kemik?0xc6b18bu:tac?0xcb9142u:0x968269u,kemik ? .09f : .42f),
                Boya(ayar.vurgu,.149f)};
            return sonuc;
        }

        // Tek ağ, üç malzeme. Oval halkalar ve konik boynuzlar dışa sarılır.
        sealed class Ag
        {
            readonly List<Vector3> v=new List<Vector3>();
            readonly List<int>[] t={new List<int>(),new List<int>(),new List<int>()};
            int kesit;
            int once;
            int sayi;
            void Halka(Vector3 c,Vector3 u,Vector3 d,float r,int n,int m)
            {
                int ilk=v.Count;
                for(int j=0;j<n;j++)
                {
                    float a=Mathf.PI*2f*j/n;
                    v.Add(c+r*(u*Mathf.Cos(a)+d*Mathf.Sin(a)));
                }
                if(kesit>0)
                {
                    int tur=Mathf.Max(sayi,n);
                    for(int j=0;j<tur;j++)
                    {
                        int a=once+j%sayi,b=once+(j+1)%sayi;
                        int x=ilk+j%n,y=ilk+(j+1)%n;
                        if(a!=b){t[m].Add(a);t[m].Add(b);t[m].Add(x);}
                        if(x!=y){t[m].Add(b);t[m].Add(y);t[m].Add(x);}
                    }
                }
                once=ilk;
                sayi=n;
                kesit++;
            }

            public void Kemer(Vector3 c,float r,float oran,float[] y,float[] cap,int m)
            {
                kesit=0;
                for(int j=0;j<y.Length;j++)
                    Halka(c+Vector3.up*(y[j]*r),Vector3.right,Vector3.back*oran,cap[j]*r,cap[j]==0?1:18,m);
            }

            public void Punta(Vector3 c,Vector3 yon,float r,Vector3 egri,int m)
            {
                kesit=0;
                Vector3 a=yon.normalized;
                var u=Vector3.Cross(a,Mathf.Abs(a.y)<.89f?Vector3.up:Vector3.forward).normalized;
                var d=Vector3.Cross(a,u);
                Halka(c,u,d,0,1,m);
                Halka(c+.123f*yon+.317f*egri,u,d,r,9,m);
                Halka(c+.395f*yon+.874f*egri,u,d,r*.819f,9,m);
                Halka(c+.67f*yon+.723f*egri,u,d,r*.559f,9,m);
                Halka(c+.86f*yon+.324f*egri,u,d,r*.266f,9,m);
                Halka(c+yon,u,d,0,1,m);
            }

            // Ölücü. Açık yüz kemerinden enseye uzanan pileli kumaş.
            // Dış ve iç kabuk ayrı normal taşır. Dar kıvrım ikisini bağlar.
            public void Kapuson(Vector3 merkez,float r)
            {
                const int n=24;
                float[] derinlik={1.19f,1.26f,1.16f,.89f,.48f,.03f,-.48f,-.97f,-1.33f,-1.48f};
                float[] en={.86f,.94f,1.02f,1.14f,1.22f,1.25f,1.18f,.98f,.57f,.02f};
                float[] tepe={.58f,.62f,.75f,1.02f,1.21f,1.32f,1.31f,1.14f,.83f,.42f};
                int son=en.Length-1;
                for(int kat=0;kat<2;kat++)
                for(int i=0;i<=son;i++)
                for(int j=0;j<=n;j++)
                {
                    float k=(2f*j/n)-1f, a=k*1.95f;
                    float yan=Mathf.Abs(k);
                    float pile=.042f*Mathf.Sin(k*23f+i*.38f)*Mathf.Sin(yan*Mathf.PI);
                    float x=Mathf.Sin(a)*(en[i]+pile-.048f*kat);
                    float y=tepe[i]-(1f-Mathf.Cos(a))*1.09f-yan*yan*.87f+pile-.046f*kat;
                    float z=derinlik[i]-.53f*yan*yan*(1f-i/(float)son)+.02f*kat;
                    v.Add(merkez+new Vector3(x,y,z)*r);
                }
                int h=n+1, ec=(son+1)*h;
                void Yama(int a,int b,int c,int d,int m)
                {
                    var l=t[m];
                    l.Add(a);l.Add(b);l.Add(c);l.Add(a);l.Add(c);l.Add(d);
                }
                for(int i=0;i<son;i++)
                for(int j=0;j<n;j++)
                {
                    int a=i*h+j, b=a+ec;
                    Yama(a,a+1,a+1+h,a+h,i==1?1:0);
                    Yama(b,b+h,b+1+h,b+1,2);
                    if(i==0)Yama(a,b,b+1,a+1,1);
                    if(i==son-1)Yama(a+h,a+h+1,b+h+1,b+h,0);
                    if(j==0)Yama(a,a+h,b+h,b,0);
                    if(j==n-1)Yama(a+1,b+1,b+h+1,a+h+1,0);
                }
            }

            // Öcü. Alın, yanak ve çene tutamları baş kemiğini takip eder.
            // Göz hattı (+.075) ile burnun önünü açık bırak.
            public void Yele()
            {
                // Eliptik, üst üste binen ve uca doğru incelen tutamlar.
                // Dipler kafatasında, yüz kenarı çeneye doğru kıvrılır.
                void Tutam(Vector3 dip,Vector3 uc,Vector3 yay,Vector3 en,float genislik,int renk)
                {
                    kesit=0;
                    var yon=(uc-dip).normalized;
                    var d=Vector3.Cross(yon,en).normalized;
                    var u=Vector3.Cross(d,yon);
                    void Sira(float t,float yaricap)
                    {
                        var o=Vector3.Lerp(dip,uc,t)+yay*(4*t*(1-t));
                        Halka(o,u,d*.45f,yaricap*genislik,yaricap==0?1:7,renk);
                    }
                    Sira(0,0);Sira(.17f,.82f);Sira(.39f,1);Sira(.65f,.72f);Sira(.87f,.31f);Sira(1,0);
                }
                for(int i=-10;i<=10;i++)
                {
                    float u=i*.1f, k=Mathf.Abs(u), dalga=Mathf.Sin(i*4.18f);
                    var dip=new Vector3(u*.132f,.167f-.043f*k,.171f-.077f*k);
                    var uc=new Vector3(u*.159f+.028f*dalga,.29f-.134f*k+.045f*dalga,-.146f);
                    var yay=new Vector3(.017f*dalga,.11f,.043f+.012f*dalga);
                    Tutam(dip,uc,yay,Vector3.right,.037f+.008f*dalga,0);
                    Tutam(dip,uc,yay+new Vector3(.008f,.017f,.006f),Vector3.right,.006f+.003f*dalga,1);
                }
                for(int taraf=-1;taraf<=1;taraf+=2)
                {
                    Vector3 Yan(float x,float y,float z)=>new Vector3(taraf*x,y,z);
                    for(int j=0;j<3;j++)for(int i=0;i<10;i++)
                    {
                        float t=i/9f, golge=Mathf.Sin(i*4.7f+j*1.91f+taraf), yon=Mathf.Cos(i*2.37f+j);
                        var dip=Yan(.118f+.009f*j-.028f*t,.192f-.236f*t,.124f-.052f*j);
                        var uc=Yan(.221f+.016f*j-.115f*t+.027f*yon,.053f-.263f*t+.032f*golge,.036f-.093f*j+.103f*t+.035f*yon);
                        var yay=Yan(.027f+.019f*t,.017f*yon,.033f+.017f*golge);
                        Tutam(dip,uc,yay,Vector3.forward,.038f+.009f*yon,0);
                        Tutam(dip,uc,yay+Yan(.013f,0,.012f),Vector3.forward,.009f+.004f*golge,1);
                    }
                    for(int i=0;i<5;i++)
                    {
                        float t=i*.25f;
                        var dip=Yan(.025f+.08f*t,-.14f+.084f*t,.222f-.071f*t);
                        Punta(dip,Yan(.041f+.014f*t,-.098f,-.066f),.033f,Yan(.012f,-.006f,.025f),i%3==1?1:0);
                    }
                    Punta(Yan(.063f,-.112f,.217f),Yan(.028f,.091f,.019f),.017f,Yan(.006f,0,.018f),2);
                }
            }

            // E064. Baş bağ uzayında alın ve çeneden öne büyüyen iki ayrı
            // kesit dizisi. Aralarındaki koyu damak, tek tek görünen dişlerin arkası.
            public void Kobold()
            {
                var x=Vector3.right;
                var y=Vector3.up;
                var z=Vector3.forward;
                void Cene(int boya,params (float ileri,float yuk,float en,float yaricap)[] hat)
                {
                    kesit=0;
                    foreach(var p in hat)
                        Halka(z*p.ileri+y*p.yuk,x,y*(p.yaricap/p.en),p.en,16,boya);
                    var son=hat[hat.Length-1];
                    Halka(z*(son.ileri+.002f)+y*son.yuk,x,y,0,1,boya);
                }
                Cene(2,(.167f,.003f,.113f,.055f),(.231f,-.006f,.126f,.073f),
                    (.325f,-.013f,.116f,.061f),(.381f,-.015f,.092f,.053f),
                    (.419f,-.007f,.083f,.055f),(.442f,-.010f,.068f,.047f),(.453f,-.016f,.047f,.031f));
                Cene(0,(.227f,-.087f,.11f,.049f),(.32f,-.09f,.093f,.037f),
                    (.402f,-.093f,.052f,.033f),(.424f,-.092f,.041f,.032f));
                Cene(2,(.13f,-.126f,.132f,.061f),(.247f,-.14f,.133f,.051f),
                    (.334f,-.149f,.105f,.041f),(.397f,-.14f,.081f,.036f),(.430f,-.129f,.052f,.031f));
                for(int i=-1;i<=1;i+=2)
                {
                    var u=x*i;
                    Punta(new Vector3(i*.051f,.015f,.422f),z*.028f+y*.003f,.014f,u*.004f,0);
                    // Üstte köpek dişleri baskın. Altta karşı çenenin aralıklarına oturan dişler.
                    for(int j=0;j<9;j++)
                    {
                        float f=j/8f;
                        var p=u*(.119f-.037f*f-.026f*f*f)+z*(.248f+.171f*f);
                        bool uzun=j==6||j==1;
                        float boy=uzun?.073f:.036f+.007f*Mathf.Sin(2.3f*j+i);
                        Punta(p-y*(.04f+.003f*f),-y*boy-z*(uzun?.016f:.006f),uzun?.012f:.0075f,u*.003f,1);
                        if(j!=8)
                            Punta(p-y*(.127f-.011f*f)+z*.010f-u*.003f,
                                y*(j==3?.055f:.032f+.005f*Mathf.Cos(j))+z*.007f,.007f,u*.002f,1);
                    }
                    // Burnu kaşa bağlayan eğik, birbiri üzerine binen kemik plakalar.
                    for(int j=0;j<6;j++)
                    {
                        float f=j/5f;
                        var p=u*(.072f-.020f*f)+y*(.032f-.012f*f)+z*(.229f+.158f*f);
                        Punta(p,u*(.025f-.012f*f)+y*(.039f-.024f*f)-z*.055f,.029f-.011f*f,y*.006f,2);
                        Punta(p+u*(.035f-.014f*f)-y*.043f,u*.028f+y*.023f-z*.047f,.022f-.004f*f,y*.002f,2);
                    }
                    // Kaş pulları ve şakaktan geriye kıvrılan boynuzlar.
                    Punta(new Vector3(.034f*i,.125f,.183f),u*.135f+y*.066f-z*.176f,.037f,y*.017f,2);
                    var kok=u*.096f+y*.193f+z*.027f;
                    kesit=0;
                    var yon=u*.122f+y*.228f-z*.233f;
                    for(int k=0;k<=20;k++)
                    {
                        float f=k/20f;
                        var eksen=yon-z*(.31f*(1-2*f));
                        var a=Vector3.Cross(eksen,x).normalized;
                        var b=Vector3.Cross(eksen.normalized,a);
                        float r=.069f*(1-f*f)*((k%2)==1?.90f:1);
                        Halka(kok+yon*f-z*(.31f*f*(1-f)),a,b,r,k==20?1:12,k<3?2:1);
                    }
                    for(int j=0;j<4;j++)
                    {
                        var p=u*(.116f+.006f*j)+y*(.048f-.056f*j)+z*(.123f-.018f*j);
                        Punta(p,u*(.096f-.009f*j)-z*(.144f-.008f*j)-y*(.012f+.017f*j),.044f-.004f*j,y*.011f,2);
                    }
                    for(int j=0;j<3;j++)
                        Punta(u*(.044f+.023f*j)+y*(.19f-.007f*j)+z*.091f,
                            u*.029f+y*(.139f-.019f*j)-z*.128f,.038f,y*.023f,2);
                }
                for(int j=0;j<4;j++)
                    Punta(y*(.213f-.018f*j)+z*(.080f-.056f*j),y*(.139f-.012f*j)-z*.077f,.046f,z*.022f,2);
            }

            public Mesh Olustur(string ad)
            {
                var mesh=new Mesh {name=ad, subMeshCount=t.Length};
                mesh.SetVertices(v);
                for(int i=0;i<t.Length;i++)mesh.SetTriangles(t[i],i,false);
                mesh.RecalculateNormals();
                mesh.RecalculateBounds();
                return mesh;
            }
        }
    }
}
