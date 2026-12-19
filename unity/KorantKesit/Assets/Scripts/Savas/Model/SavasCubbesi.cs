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

        // Etek ve üstlüğün ana rengi aynı kaynaktan seçilir.
        internal static Color32 Iplik(bool ocak,string sinif) => (ocak,sinif) switch
        {
            (true,"mage") => new Color32(111,23,42,255),
            (true,"priest") => new Color32(235,190,125,255),
            (false,"mage") => new Color32(99,48,147,255),
            (false,"priest") => new Color32(236,226,202,255),
            (true,_) => new Color32(122,29,38,255),
            _ => new Color32(31,61,108,255)
        };

        // Goblin.glb gövdesinin bağ uzayında kalçadan baldır hizasına.
        internal static void Olucu(Transform model,List<Material> sahip)
        {
            var kaynak=Array.Find(model.GetComponentsInChildren<SkinnedMeshRenderer>(true),
                r=>r.sharedMesh && r.sharedMesh.vertexCount==6972);
            var shader=Resources.Load<Shader>("KorantArazi/IslemeliKumas");
            if(!kaynak || !shader || !shader.isSupported)return;
            var kemikler=kaynak.bones;
            int Bul(string son)=>Array.FindIndex(kemikler,k=>k && k.name.EndsWith(son,StringComparison.Ordinal));
            int bel=Bul("Hips"),sol=Bul("LeftUpLeg"),sag=Bul("RightUpLeg");
            int solDiz=Bul("LeftLeg"),sagDiz=Bul("RightLeg");
            if(bel<0 || sol<0 || sag<0 || solDiz<0 || sagDiz<0)return;
            var bag=kaynak.sharedMesh.bindposes;
            var merkez=bag[bel].inverse.MultiplyPoint3x4(Vector3.zero);
            float solX=bag[sol].inverse.MultiplyPoint3x4(Vector3.zero).x;
            const int en=56,boy=12;
            var v=new Vector3[(en+1)*(boy+1)];
            var uv=new Vector2[v.Length];
            var agirlik=new BoneWeight[v.Length];
            var t=new int[6*en*boy];
            int n=0;
            for(int i=0;i<=en;i++)
            {
                float q=i/(float)en;
                float a=(q-.5f)*Mathf.PI*2;
                float x=Mathf.Sin(a),z=Mathf.Cos(a);
                float solPay=Mathf.SmoothStep(0,1,Mathf.InverseLerp(-.44f,.44f,x*Mathf.Sign(solX)));
                float asimetri=.043f*Mathf.Cos(11*a)+.027f*Mathf.Sin(18*a);
                for(int j=0;j<=boy;j++)
                {
                    int k=i+j*(en+1);
                    float f=j/(float)boy;
                    float pile=(.006f+f*.016f)*Mathf.Cos(14*a+.4f*f);
                    float y=.057f-f*(.635f-.068f*z)+asimetri*f*f*f;
                    float acilma=Mathf.SmoothStep(0,1,Mathf.Min(1,f*2.7f));
                    float rx=.232f+acilma*.058f+f*.075f+pile;
                    float rz=.205f+acilma*.051f+f*.059f+pile;
                    v[k]=merkez+new Vector3(rx*x,y,rz*z-.04f+.02f*f);
                    uv[k]=new Vector2(q,1-f);
                    float ust=.92f*Mathf.SmoothStep(0,1,Mathf.InverseLerp(.005f,-.28f,y));
                    float diz=.52f*Mathf.SmoothStep(0,1,Mathf.InverseLerp(-.31f,-.61f,y));
                    int yakin=solPay>.5f?solDiz:sagDiz;
                    diz*=Mathf.Abs(2*solPay-1);
                    agirlik[k]=new BoneWeight{boneIndex0=bel,weight0=1-ust,
                        boneIndex1=sol,weight1=(ust-diz)*solPay,boneIndex2=sag,weight2=(ust-diz)*(1-solPay),
                        boneIndex3=yakin,weight3=diz};
                    if(i==0 || j==0)continue;
                    int once=k-en-1;
                    t[n++]=once-1;t[n++]=k-1;t[n++]=k;
                    t[n++]=once-1;t[n++]=k;t[n++]=once;
                }
            }
            var ag=new Mesh{name="Ölücü cübbesi",vertices=v,uv=uv,triangles=t,bindposes=bag,boneWeights=agirlik};
            ag.RecalculateBounds();ag.RecalculateNormals();
            var normal=ag.normals;
            for(int j=0;j<=boy;j++)
            {
                int k=j*(en+1);
                normal[k]=normal[k+en]=(normal[k]+normal[k+en]).normalized;
            }
            ag.normals=normal;
            var obj=new GameObject(ag.name);
            obj.transform.SetParent(kaynak.transform,false);
            obj.AddComponent<SavasCubbesi>().kumas=ag;
            var g=obj.AddComponent<SkinnedMeshRenderer>();
            g.bones=kemikler;g.rootBone=kaynak.rootBone;g.sharedMesh=ag;g.localBounds=kaynak.localBounds;
            var mal=new Material(shader){name=ag.name};
            mal.SetColor("_BaseColor",new Color32(48,39,51,255));
            mal.SetFloat("_Isleme",.055f);
            mal.SetColor("_Astar",new Color32(28,21,31,255));
            sahip.Add(mal);g.sharedMaterial=mal;
        }

        internal static void Kur(Transform model,string adres,string sinif,List<Material> sahip)
        {
            bool muhafiz=adres=="modeller/KragmirMuhafiz.glb";
            bool sancak=adres=="modeller/ElenthaSifaci.glb";
            bool ocak=adres=="modeller/KragmirOrgu.glb" || muhafiz;
            bool sifa=sinif=="priest";
            if((!ocak && !sancak && adres!="modeller/ElenthaAvci.glb") || (!sifa && sinif!="mage"))return;
            // Aynı GLB içinde farklı bağ uzayları var. Kalça ile iki dizi
            // taşıyan asıl alt bedenin bağını kullan, tokaları örnekleme.
            string alt=muhafiz?"Zirh_legs_0":"Zirh_legs_1";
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
                        if(muhafiz && sifa)uc=.91f-.15f*kenar;
                        else if(muhafiz)uc=.98f-.16f*kenar+.029f*dalga;
                        else if(sancak)uc+=.043f;
                        float y=(muhafiz?.064f:.087f)-f*uc;
                        // Kemerin altındaki ilk kareler kalçada kalır, iki kanat
                        // bacakların hareketini ancak kasık çizgisinin altında izler.
                        float asagi=Mathf.SmoothStep(0,1,Mathf.InverseLerp(.095f,-.125f,y));
                        float plis=(.003f+.016f*f)*dalga*asagi;
                        float pay=.031f*Mathf.SmoothStep(0,1,Mathf.InverseLerp(.063f,-.04f,y))
                            *(1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(-.12f,-.32f,y)));
                        float rx=.205f+pay+asagi*.069f+plis+.022f*f*f;
                        float rz=.184f+pay+asagi*.056f+plis+.023f*f*f;
                        // Kragmir erkek tek beden. Cübbe yayını ortak kemerin
                        // kenarına oturt, bacak kemiğini sınıfa göre değiştirme.
                        if(muhafiz)
                        {
                            rx=.257f+.102f*asagi+pay+.039f*f+plis;
                            rz=.212f+.081f*asagi+pay+.032f*f+plis;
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
            m.SetColor("_BaseColor",Iplik(ocak,sinif));
            m.SetColor("_Astar",ocak?(sifa?new Color32(118,23,19,255):new Color32(68,16,24,255)):new Color32(15,35,80,255));
            m.SetFloat("_Sifa",sifa?1:0);
            sahip.Add(m);
            r.sharedMaterial=m;
        }
    }
}
