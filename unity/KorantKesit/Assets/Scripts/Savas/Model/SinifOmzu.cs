using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    // İki taraf tek ağda. Ölçüler göğüs kemiğinin yerel uzayında milimetredir.
    // Kragmir'in hareketli plakası kendi askısında kalır, içteki deri kolu göğse bağlar.
    public sealed class SinifOmzu : MonoBehaviour
    {
        Mesh ag;
        void OnDestroy(){ if(ag)Destroy(ag); }

        internal static void Kur(Transform model,string adres,string meslek,Korant.Motor.DonanimParcasi gogus,List<Material> sahip)
        {
            bool deri=adres==ElDonanimi.Kragmir;
            // ElenthaSifaci üzerinde hazır omuzlar var. Üzerlerine ikinci bir kabuk ekleme.
            if(!deri && adres!="modeller/ElenthaAvci.glb" && adres!="modeller/KragmirOrgu.glb")return;
            bool izci=meslek=="rogue";
            bool zirhli=!deri && (izci || meslek=="mage" || meslek=="priest") && gogus!=null;
            if(!deri && (meslek==null || (izci && !zirhli)))return;
            var kemik=ModelKurucu.SonekleBul(model,deri?"Chest":"Spine2");
            if(!kemik)return;
            bool buyu=meslek=="mage",sifa=meslek=="priest";
            bool plaka=adres=="modeller/ElenthaAvci.glb" && meslek=="warrior";
            var obj=new GameObject(deri?"Omuz bağı":"Omuz "+meslek);
            obj.transform.SetParent(kemik,false);
            obj.transform.localScale=.001f*Vector3.one;
            var v=new List<Vector3>();
            var t=new[]{new List<int>(),new List<int>()};
            // Dikiş payı her iki uçtan içe kıvrılır. Dış kenarda pirinç fitil.
            const int n=24;
            float y=deri?337:104;
            float z=deri?-19:-32;
            float en=deri?106:110;
            float ic=deri?94:83;
            float dis=deri?230:sifa?216:buyu?240:250;
            float h=deri?73:96;
            void Uc(int mal,int a,int b,int c,bool ters)
            {
                t[mal].Add(a);t[mal].Add(ters?c:b);t[mal].Add(ters?b:c);
            }
            for(int s=-1;s<=1;s+=2)
            {
                int ilk=v.Count;
                if(zirhli)
                {
                    // Tek parçanın üst hattı, dışta yükselen dudak ve alttaki iki
                    // hareket payı. Arkadaki iç yüz yanlarda dış yüzle birleşir.
                    var katlar=new(float yuk,float gen,int mal)[]{
                        (214,15,0),(211,35,0),(208,44,1),(204,47,1),(191,67,0),
                        (184,82,0),(177,99,1),(173,102,1),(166,104,0),(159,86,0),
                        (150,92,0),(136,101,0),(132,103,1),(128,104,1),(121,90,0),
                        (110,95,0),(96,99,0),(91,100,1),(87,101,1),(82,92,0),
                        (94,80,0),(123,74,0),(154,70,0),(174,52,0),(181,18,0)
                    };
                    for(int j=0;j<katlar.Length;j++)
                    {
                        var (yuk,gen,mal)=katlar[j];
                        float altPay=Mathf.Clamp01((193-yuk)/110f);
                        float dudak=Mathf.Exp(-Mathf.Pow((yuk-178f)/20,2));
                        for(int i=0;i<n;i++)
                        {
                            float f=2*Mathf.PI*i/n;
                            float yan=Mathf.Cos(f),on=Mathf.Sin(f);
                            float uc=Mathf.Pow(Mathf.Max(0,yan),6);
                            float sivri=Mathf.Pow(Mathf.Max(0,-yan),8);
                            float kabartma=Mathf.Pow(Mathf.Abs(on),9);
                            float x=167+40*altPay+gen*yan*(izci ? .72f:.86f);
                            float yy=yuk-16*altPay*yan;
                            yy+=dudak*uc*(buyu?36:sifa?17:11)-14*kabartma;
                            yy+=Mathf.Max(0,yuk-185)*sivri*(buyu?1.24f:.55f);
                            x+=dudak*uc*(buyu?26:sifa?11:3);
                            yy-=altPay*uc*(izci?6:13);
                            if(izci)yy=136+(yy-136)*.87f;
                            v.Add(new Vector3(s*x,yy,z+gen*on*(izci ? .90f:1)));
                            if(j==0)continue;
                            int a=ilk+(j-1)*n+i,b=ilk+(j-1)*n+(i+1)%n;
                            Uc(mal,a,b,a+n,s<0);
                            Uc(mal,a+n,b,b+n,s<0);
                        }
                    }
                    int alt=ilk+(katlar.Length-1)*n;
                    for(int i=1;i<n-1;i++)
                    {
                        Uc(0,ilk,ilk+i+1,ilk+i,s<0);
                        Uc(0,alt,alt+i,alt+i+1,s<0);
                    }
                    continue;
                }
                if(plaka)
                {
                    // Aşağı açılan tek omuzluk. Üç sıra aynı kenarları
                    // paylaşır. İç astar, tepede ve altta kapakla sonlanır.
                    var katlar=new(float yuk,float gen,int mal)[]{
                        (218,19,0),(213,49,0),(205,72,0),(189,93,0),
                        (174,107,0),(166,113,1),(162,115,1),(155,114,0),(152,99,0),
                        (133,105,0),(120,107,1),(116,109,1),(111,106,0),(108,93,0),
                        (87,97,0),(77,100,1),(73,101,1),(69,99,0),(69,88,0),
                        (77,80,0),(106,77,0),(150,79,0),(182,55,0),(186,17,0)
                    };
                    for(int j=0;j<katlar.Length;j++)
                    {
                        var (yuk,gen,mal)=katlar[j];
                        float altta=Mathf.Clamp01((204-yuk)/130f);
                        for(int i=0;i<n;i++)
                        {
                            float f=2*Mathf.PI*i/n;
                            float yan=Mathf.Cos(f),on=Mathf.Sin(f);
                            float tepe=Mathf.Pow(Mathf.Max(0,-yan),5);
                            float mahmuz=tepe*Mathf.Clamp01((yuk-160)/48f)*gen*.43f;
                            float disHat=Mathf.Pow(Mathf.Max(yan,0),6);
                            float x=165+52*altta+gen*.83f*yan;
                            float yy=yuk+mahmuz-(10*disHat+19*yan)*altta;
                            v.Add(new Vector3(s*x,yy,z+gen*on));
                            if(j==0)continue;
                            int a=ilk+(j-1)*n+i,b=ilk+(j-1)*n+(i+1)%n;
                            Uc(mal,a,b,a+n,s<0);
                            Uc(mal,a+n,b,b+n,s<0);
                        }
                    }
                    int alt=ilk+(katlar.Length-1)*n;
                    for(int i=1;i<n-1;i++)
                    {
                        Uc(0,ilk,ilk+i+1,ilk+i,s<0);
                        Uc(0,alt,alt+i,alt+i+1,s<0);
                    }
                    continue;
                }
                var profil=new(float u,float r)[]{
                    (0,.68f),(.10f,.88f),(.19f,.93f),(.22f,.99f),(.26f,.99f),
                    (.29f,.96f),(.58f,1.05f),(.76f,.99f),(.80f,1.01f),(.85f,.97f),
                    (.88f,.88f),(.94f,.78f),(.995f,.53f),(1,.36f),(.96f,.21f),(.84f,.17f),(.78f,.64f),(.58f,.83f),(.24f,.78f),(.01f,.58f)
                };
                for(int j=0;j<profil.Length;j++)
                {
                    var (u,r)=profil[j];
                    for(int i=0;i<n;i++)
                    {
                        float a=i*(2*Mathf.PI/n);
                        float on=Mathf.Sin(a),tepe=Mathf.Cos(a);
                        float orta=Mathf.Max(tepe,0);
                        float sivri=buyu?Mathf.Pow(orta,8)*u*u:0;
                        float yan=deri?0:Mathf.Pow(Mathf.Abs(on),5)*u*u;
                        float x=Mathf.Lerp(ic,dis,u)+sivri*25-yan*14;
                        float yy=y+h*r*tepe+sivri*38-yan*(sifa?29:13);
                        if(!deri)yy-=Mathf.Max(0,u-.55f)*69;
                        if(deri)
                        {
                            yy+=orta*8-u*u*25-Mathf.Pow(Mathf.Abs(on),6)*13;
                            x-=Mathf.Abs(on)*18;
                        }
                        else if(sifa)yy+=Mathf.Pow(orta,5)*u*14;
                        else if(!buyu)yy+=Mathf.Pow(orta,4)*u*16;
                        v.Add(new Vector3(s*x,yy,z+en*r*on));
                    }
                }
                for(int j=0;j<profil.Length;j++)
                for(int i=0;i<n;i++)
                {
                    int iz=ilk+j*n,son=ilk+((j+1)%profil.Length)*n;
                    int k=(i+1)%n;
                    int m=j==3 || j==8 || j==9 || j==13?1:0;
                    Uc(m,iz+i,iz+k,son+i,s<0);
                    Uc(m,son+i,iz+k,son+k,s<0);
                }
            }
            var a0=obj.AddComponent<SinifOmzu>().ag=new Mesh{name=obj.name};
            a0.SetVertices(v);a0.subMeshCount=2;
            for(int i=0;i<2;i++)a0.SetTriangles(t[i],i);
            a0.RecalculateNormals();a0.RecalculateBounds();
            obj.AddComponent<MeshFilter>().sharedMesh=a0;
            Material Boya(Color32 renk,float metal)
            {
                var m=SavasMalzemeleri.Boyali(SavasMalzemeleri.GovdeSablonu(null),renk,sahip);
                if(m.HasProperty("_Metallic"))m.SetFloat("_Metallic",metal);
                if(m.HasProperty("_Smoothness"))m.SetFloat("_Smoothness",.44f);
                return m;
            }
            var ton=plaka?new Color32(125,135,152,255):deri?new Color32(47,36,36,255):buyu?new Color32(56,32,100,255):
                sifa?new Color32(209,181,133,255):new Color32(82,108,142,255);
            var kenar=plaka?new Color32(191,199,202,255):deri?new Color32(163,96,55,255):buyu?new Color32(136,192,244,255):new Color32(221,163,77,255);
            if(!deri && (buyu || sifa))
            {
                bool ocak=adres=="modeller/KragmirOrgu.glb";
                ton=sifa?new Color32(206,171,97,255):SavasCubbesi.Iplik(ocak,meslek);
                kenar=ocak?new Color32(244,130,60,255):new Color32(218,195,142,255);
            }
            if(zirhli)
            {
                bool kor=adres=="modeller/KragmirOrgu.glb";
                ton=izci ? kor ? new Color32(105,25,32,255) : new Color32(38,52,74,255) :
                    sifa ? kor ? new Color32(137,90,43,255) : new Color32(167,157,137,255) :
                    kor ? new Color32(78,35,27,255) : new Color32(69,42,90,255);
                kenar=kor ? new Color32(210,131,64,255) : new Color32(211,174,99,255);
            }
            var ana=Boya(ton,deri ? .15f:.56f);
            var fitil=Boya(kenar,.7f);
            if(zirhli)
            {
                ana.name=gogus.taban+" / Omuz";
                fitil.name=gogus.taban+" / Fitil";
            }
            obj.AddComponent<MeshRenderer>().sharedMaterials=new[]{ana,fitil};
        }
    }
}
