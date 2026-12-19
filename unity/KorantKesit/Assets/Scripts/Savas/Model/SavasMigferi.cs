using UnityEngine;
using System.Collections.Generic;

namespace Korant.Savas
{
    // Saçı ve kapüşonu koruyan açık alınlık. Ölçüler, bind pozunda baş
    // kemiğine göre mm. İskelet veya karakter boyu üzerinde değişiklik yok.
    public sealed class SavasMigferi : MonoBehaviour
    {
        Mesh ag;
        void OnDestroy(){if(ag)Destroy(ag);}

        // Ortak kapüşonun baş kemiği uzayında 15 derecede bir ölçülmüş
        // yatay kesitleri. Önden enseye (mm), üst sırada kumaş içe daralır.
        static readonly float[] Alt={8,8,11,8,7,4,4,5,5,7,8,16,16};
        static readonly float[] Ust={24,21,22,22,19,16,14,13,13,14,17,25,25};
        static float Kapuson(int i,float b)
        {
            int k=i<=24?i:48-i;
            int a=k/2,c=(k+1)/2;
            float alt=(Alt[a]+Alt[c])*.5f,ust=(Ust[a]+Ust[c])*.5f;
            float pay=Mathf.Lerp(6f,9f,Mathf.InverseLerp(13f,19f,k));
            return pay-alt-(ust-alt)*b/20f;
        }

        internal static void Kur(Transform bas,string adres,string taban,int seviye,Color ton,List<Material> sahip)
        {
            // en yarıçapı, taban, derinlik merkezi, derinlik yarıçapı, yerel ölçek, eğim
            var (x,y,z,d,s,egim)=adres switch {
                ElDonanimi.Kragmir=>(120f,183f,0f,157f,.8952f,-1.36f),
                "modeller/KragmirOrgu.glb"=>(120f,120f,13f,157f,.8173f,-1.36f),
                "modeller/ElenthaAvci.glb"=>(111f,147f,32f,165f,.8322f,1.53f),
                "modeller/ElenthaSifaci.glb" or "modeller/KragmirAvci.glb"=>(108f,104f,23f,139f,1.0044f,0f),
                "modeller/KragmirMuhafiz.glb"=>(108f,97f,4f,107f,1.1463f,0f),
                "modeller/KragmirSaman.glb"=>(115f,117f,3f,100f,1.5132f,0f),
                "modeller/KragmirBuyucu.glb"=>(119f,144f,70f,147f,1.0123f,0f),
                _=>(0f,0f,0f,0f,0f,0f)
            };
            if(s<=0)return;
            bool kapuson=adres=="modeller/KragmirAvci.glb" || adres=="modeller/ElenthaSifaci.glb";
            var obj=new GameObject(taban);
            obj.transform.SetParent(bas,false);
            obj.transform.localScale=Vector3.one*s*.001f;
            obj.transform.localRotation=Quaternion.Euler(egim,0,0);
            var v=new List<Vector3>();
            var t=new[]{new List<int>(),new List<int>(),new List<int>()};
            void Yuz(int m,Vector3 a,Vector3 b,Vector3 c)
            {
                int k=v.Count;
                v.Add(a);v.Add(b);v.Add(c);
                t[m].Add(k);t[m].Add(k+1);t[m].Add(k+2);
            }
            void Dort(int m,Vector3 a,Vector3 b,Vector3 c,Vector3 e)
            {Yuz(m,a,b,c);Yuz(m,a,c,e);}
            const int n=48;
            Vector3 P(int i,int j)
            {
                float a=(i%n)*(2*Mathf.PI/n);
                float yan=Mathf.Abs(Mathf.Sin(a));
                float on=Mathf.Max(0,Mathf.Cos(a));
                float tepe=Mathf.Pow(on,25)*(16+5*seviye)+Mathf.Pow(yan,14)*(7+4*seviye);
                if(kapuson)tepe*=.65f;
                float h=y-32*yan+5*on;
                var (r,b)=j switch {
                    0=>(-6f,0f),1=>(3f,0f),2=>(5f,4f),3=>(3f,7f),
                    4=>(1f,21+tepe),5=>(3f,23+tepe),6=>(2f,27+tepe),
                    _=>(-7f,27+tepe)};
                if(kapuson)r+=Kapuson(i%n,b);
                return new Vector3(Mathf.Sin(a)*(x+r),h+b,z+Mathf.Cos(a)*(d+r));
            }
            for(int i=0;i<n;i++)
            for(int j=0;j<8;j++)
            {
                int k=(j+1)%8;
                Dort(j==3 || j==7?0:1,P(i,j),P(i+1,j),P(i+1,k),P(i,k));
            }
            // Merkez taşı ve çevresindeki kapalı metal yuva.
            var orta=new Vector3(0,y+18+1.8f*seviye,z+d+5);
            if(kapuson)orta.z+=Kapuson(0,orta.y-y-5);
            Vector3 Tas(int i,float u,float derin)
            {
                float a=i*Mathf.PI/2;
                return orta+new Vector3(17*u*Mathf.Cos(a),(18+seviye)*u*Mathf.Sin(a),derin-(kapuson?.80f*(18+seviye)*u*Mathf.Sin(a):0f));
            }
            for(int i=0;i<4;i++)
            {
                Dort(1,Tas(i,1,-9),Tas(i+1,1,-9),Tas(i+1,.83f,4),Tas(i,.83f,4));
                Dort(1,Tas(i,.83f,4),Tas(i+1,.83f,4),Tas(i+1,.64f,4),Tas(i,.64f,4));
                Yuz(2,Tas(i,.64f,4),Tas(i+1,.64f,4),orta+Vector3.forward*13);
                Yuz(0,Tas(i+1,1,-9),Tas(i,1,-9),orta-Vector3.forward*9);
            }
            var m=obj.AddComponent<SavasMigferi>().ag=new Mesh{name=taban};
            m.SetVertices(v);m.subMeshCount=3;
            for(int j=0;j<3;j++)m.SetTriangles(t[j],j,false);
            m.RecalculateNormals();m.RecalculateBounds();
            obj.AddComponent<MeshFilter>().sharedMesh=m;
            Material Boya(Color c,float metal)
            {
                var a=SavasMalzemeleri.Boyali(SavasMalzemeleri.GovdeSablonu(null),c,sahip);
                if(a.HasProperty("_Metallic"))a.SetFloat("_Metallic",metal);
                if(a.HasProperty("_Smoothness"))a.SetFloat("_Smoothness",.56f);
                return a;
            }
            var tas=Boya(adres.Contains("Kragmir")?new Color32(255,92,27,255):new Color32(38,174,240,255),.24f);
            if(tas.HasProperty("_EmissionColor"))
            {
                tas.EnableKeyword("_EMISSION");
                tas.SetColor("_EmissionColor",SavasMalzemeleri.RenkOku(tas)*.66f);
            }
            obj.AddComponent<MeshRenderer>().sharedMaterials=new[]{
                Boya(new Color(.22f,.25f,.33f)*ton,.58f),
                Boya(seviye>=4?new Color32(242,175,83,255):new Color32(182,147,109,255),.68f),tas};
        }
    }
}
