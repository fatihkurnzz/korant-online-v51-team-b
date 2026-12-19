using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    // Aynı gövde ve silahı kullanan birlikler havuzda farklı siluetler taşır.
    // Uzunluklar kaynak GLB'nin Head bağ uzayında, metre cinsinden.
    static class DusmanBasligi
    {
        enum Bicim { Migfer, Boynuz, Tac, Ibik, Kanat, Kafatasi, BoynuzluTac, Sargi, Siper }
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
            "mob:death_knight" => new Tanim(Bicim.BoynuzluTac,.186f,5,0x4bdacc),
            "mob:doom_knight" => new Tanim(Bicim.Kanat,.159f,3,0xc24128),
            "mob:doom_soldier" => new Tanim(Bicim.Ibik,.097f,4,0x953622),
            "mob:dread_knight" => new Tanim(Bicim.Boynuz,.115f,4,0xeda42f),
            "mob:erlik" => new Tanim(Bicim.Tac,.187f,7,0xed5329),
            "mob:shadow_knight" => new Tanim(Bicim.Kanat,.126f,2,0x7e60b4),
            "mob:bugbear" => new Tanim(Bicim.Kafatasi,.136f,2,0xde8335),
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
            nesne.AddComponent<MeshRenderer>().sharedMaterials=new[]{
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
