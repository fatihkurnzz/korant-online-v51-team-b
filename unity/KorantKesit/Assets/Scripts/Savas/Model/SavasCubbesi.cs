using System;
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    // İki kanat tek ağ ve tek malzeme. Bel bağını ve diz kıvrımını
    // glTF'nin bağ matrislerinden çıkarır, canlandırılmış pozu örneklemez.
    public sealed class SavasCubbesi : MonoBehaviour
    {
        Mesh kumas;
        void OnDestroy(){if(kumas)Destroy(kumas);}

        internal static void Kur(Transform model,string adres,string sinif,List<Material> sahip)
        {
            bool saman=adres=="modeller/KragmirSaman.glb";
            bool buyucu=adres=="modeller/KragmirBuyucu.glb";
            bool sancak=adres=="modeller/ElenthaSifaci.glb";
            bool ocak=adres=="modeller/KragmirOrgu.glb" || saman || buyucu;
            bool sifa=sinif=="priest";
            if((!ocak && !sancak && adres!="modeller/ElenthaAvci.glb") || (!sifa && sinif!="mage"))return;
            // Aynı GLB içinde farklı bağ uzayları var. Kalça ile iki dizi
            // taşıyan asıl alt bedenin bağını kullan, tokaları örnekleme.
            string alt=saman||buyucu?"Zirh_legs_0":"Zirh_legs_1";
            var kaynak=Array.Find(model.GetComponentsInChildren<SkinnedMeshRenderer>(true),
                r=>r.sharedMesh && r.sharedMesh.name==alt);
            var shader=Resources.Load<Shader>("KorantArazi/IslemeliKumas");
            if(!kaynak || !shader || !shader.isSupported)return;

            var kemikler=kaynak.bones;
            var bag=kaynak.sharedMesh.bindposes;
            int Bul(string ad)=>Array.FindIndex(kemikler,k=>k && k.name.EndsWith(ad,StringComparison.Ordinal));
            Vector3 Nokta(int i)=>bag[i].inverse.MultiplyPoint3x4(Vector3.zero);
            int bel=Bul("Hips");
            if(bel<0)return;
            var merkez=Nokta(bel);
            const int en=28, boy=19;
            var v=new Vector3[2*(en+1)*(boy+1)];
            var uv=new Vector2[v.Length];
            var w=new BoneWeight[v.Length];
            var t=new int[12*en*boy];
            int p=0,l=0;
            foreach(string taraf in new[]{"Left","Right"})
            {
                int u=Bul(taraf+"UpLeg"),d=Bul(taraf+"Leg"),a=Bul(taraf+"Foot");
                if(u<0||d<0||a<0)return;
                float h=merkez.y-Nokta(a).y;
                if(h<=0)return;
                float yon=Mathf.Sign(Nokta(u).x-merkez.x);
                for(int j=0;j<=boy;j++)
                {
                    float f=(float)j/boy;
                    for(int i=0;i<=en;i++,p++)
                    {
                        float q=(float)i/en;
                        float kenar=Mathf.Abs(2*q-1);
                        float aci=Mathf.Lerp(-1.57f,1.57f,q);
                        float dalga=Mathf.Cos(q*10*Mathf.PI+.5f*f);
                        float uc=sifa?.90f-.14f*kenar:.855f-.24f*kenar+.044f*dalga;
                        if(saman)uc=.89f-.29f*kenar+.047f*dalga;
                        else if(buyucu)uc=.98f-.16f*kenar+.029f*dalga;
                        else if(sancak)uc+=.043f;
                        float y=(saman?.052f:.087f)-f*uc;
                        // Kemerin altındaki ilk kareler kalçada kalır, iki kanat
                        // bacakların hareketini ancak kasık çizgisinin altında izler.
                        float asagi=Mathf.SmoothStep(0,1,Mathf.InverseLerp(.095f,-.125f,y));
                        float plis=(.003f+.016f*f)*dalga*asagi;
                        float pay=.031f*Mathf.SmoothStep(0,1,Mathf.InverseLerp(.063f,-.04f,y))
                            *(1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(-.12f,-.32f,y)));
                        float rx=.205f+pay+asagi*.069f+plis+.022f*f*f;
                        float rz=.184f+pay+asagi*.056f+plis+.023f*f*f;
                        // Şamanın geniş, eğik kalçası ile büyücünün uzun
                        // iç giysisi için farklı kesimler. Değerler bacak boyuna göre.
                        if(saman)
                        {
                            rx=.565f+.095f*asagi+pay+.045f*f+plis*1.6f;
                            rz=.448f+.088f*asagi+pay+.026f*f+plis;
                        }
                        else if(buyucu)
                        {
                            rx=.266f+.115f*asagi+pay+.048f*f+plis;
                            rz=.245f+.090f*asagi+pay+.029f*f+plis;
                        }
                        else if(sancak)
                        {
                            rx+=.011f;
                            rz+=.043f;
                        }
                        // Kumaş kalçanın altında bacağa yapışmaz. Dış dikişteki
                        // bolluğu al, iki yırtmacı açık tut, eteğe doğru pilileri artır.
                        float etek=Mathf.SmoothStep(0,1,Mathf.InverseLerp(.23f,.89f,f));
                        float yan=Mathf.Cos(aci);
                        float kivrim=etek*(.012f*Mathf.Cos(18*Mathf.PI*q+.85f*f)-.008f);
                        rx+=kivrim-.030f*etek*yan;
                        rz+=kivrim-.014f*etek;
                        float x=yon*(rx*yan+.028f*f*f);
                        float z=rz*Mathf.Sin(aci)-.02f*f-.038f*f*f;
                        v[p]=merkez+h*new Vector3(x,y,z);
                        uv[p]=new Vector2(q,f);
                        float kalca=1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(.005f,-.355f,y));
                        float diz=.83f*Mathf.SmoothStep(0,1,Mathf.InverseLerp(-.39f,-.83f,y));
                        // Bükülen dizi tamamen takip etmek dış kanadı öne fırlatır.
                        // Paça yerçekimi doğrultusunu korurken diz önü serbest kalır.
                        float serbest=etek*(.065f+.13f*yan);
                        kalca+=serbest*(1-kalca);
                        diz*=1-serbest;
                        w[p]=new BoneWeight{boneIndex0=bel,boneIndex1=u,boneIndex2=d,
                            weight0=kalca,weight1=1-kalca-diz,weight2=diz};
                        if(j==0||i==0)continue;
                        int sol=p-en-2,sag=p-en-1;
                        t[l++]=sol;t[l++]=yon>0?sag:p-1;t[l++]=p;
                        t[l++]=sol;t[l++]=p;t[l++]=yon>0?p-1:sag;
                    }
                }
            }
            var ag=new Mesh{name="Cübbe "+sinif,vertices=v,uv=uv,triangles=t,bindposes=bag,boneWeights=w};
            ag.RecalculateNormals();
            ag.RecalculateBounds();
            var obj=new GameObject(ag.name);
            obj.transform.SetParent(kaynak.transform,false);
            obj.AddComponent<SavasCubbesi>().kumas=ag;
            var r=obj.AddComponent<SkinnedMeshRenderer>();
            r.bones=kemikler;
            r.rootBone=kaynak.rootBone;
            r.sharedMesh=ag;
            r.localBounds=kaynak.localBounds;
            var m=new Material(shader){name=ag.name};
            m.SetColor("_BaseColor",ocak?(sifa?new Color32(131,31,24,255):new Color32(94,20,41,255)):
                (sifa?new Color32(238,215,175,255):new Color32(28,75,160,255)));
            m.SetColor("_Astar",ocak?new Color32(49,23,28,255):new Color32(15,35,80,255));
            m.SetFloat("_Sifa",sifa?1:0);
            sahip.Add(m);
            r.sharedMaterial=m;
        }
    }
}
