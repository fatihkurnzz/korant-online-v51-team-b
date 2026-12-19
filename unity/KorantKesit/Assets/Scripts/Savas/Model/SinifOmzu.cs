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

        internal static void Kur(Transform model,string adres,string meslek,List<Material> sahip)
        {
            bool deri=adres==ElDonanimi.Kragmir;
            bool erkek=adres=="modeller/ElenthaSifaci.glb";
            if(!deri && !erkek && adres!="modeller/ElenthaAvci.glb" && adres!="modeller/KragmirOrgu.glb")return;
            if(!deri && (meslek==null || (meslek=="rogue" && !erkek) || (meslek=="priest" && erkek)))return;
            var kemik=ModelKurucu.SonekleBul(model,deri?"Chest":"Spine2");
            if(!kemik)return;
            bool buyu=meslek=="mage",sifa=meslek=="priest",avci=meslek=="rogue";
            var obj=new GameObject(deri?"Omuz bağı":"Omuz "+meslek);
            obj.transform.SetParent(kemik,false);
            obj.transform.localScale=.001f*Vector3.one;
            var v=new List<Vector3>();
            var t=new[]{new List<int>(),new List<int>()};
            // Dikiş payı her iki uçtan içe kıvrılır. Dış kenarda pirinç fitil.
            const int n=24;
            float boy=erkek?1.4f:1;
            float y=deri?337:erkek?133:104;
            float z=deri?-19:erkek?-44:-32;
            float en=deri?106:erkek?163:110;
            float ic=deri?94:erkek?119:83;
            float dis=deri?230:erkek?320:sifa?216:buyu?240:250;
            float h=deri?73:erkek?141:96;
            void Uc(int mal,int a,int b,int c,bool ters)
            {
                t[mal].Add(a);t[mal].Add(ters?c:b);t[mal].Add(ters?b:c);
            }
            for(int s=-1;s<=1;s+=2)
            {
                int ilk=v.Count;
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
                        float sivri=buyu?Mathf.Pow(orta,8)*u*u*boy:0;
                        float yan=deri?0:Mathf.Pow(Mathf.Abs(on),5)*u*u;
                        float x=Mathf.Lerp(ic,dis,u)+sivri*25-yan*14;
                        float yy=y+h*r*tepe+sivri*38-yan*(sifa?29:13)*boy;
                        if(!deri)yy-=Mathf.Max(0,u-.55f)*69*boy;
                        if(deri)
                        {
                            yy+=orta*8-u*u*25-Mathf.Pow(Mathf.Abs(on),6)*13;
                            x-=Mathf.Abs(on)*18;
                        }
                        else if(avci)yy-=u*u*21;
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
            var ton=deri?new Color32(47,36,36,255):buyu?new Color32(56,32,100,255):
                sifa?new Color32(209,181,133,255):avci?new Color32(54,46,46,255):new Color32(82,108,142,255);
            var kenar=deri?new Color32(163,96,55,255):buyu?new Color32(136,192,244,255):new Color32(221,163,77,255);
            obj.AddComponent<MeshRenderer>().sharedMaterials=new[]{Boya(ton,(deri || avci) ? .15f:.56f),Boya(kenar,.7f)};
        }
    }
}
