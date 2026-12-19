using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    // w:shield:0. Merkez avuçta, +Z dış yüz. Birimler metre.
    static class AhsapKalkan
    {
        public static Mesh Olustur()
        {
            var v=new List<Vector3>();
            var uv=new List<Vector2>();
            var t=new[]{new List<int>(),new List<int>(),new List<int>()};
            int Nokta(Vector3 a)
            {
                v.Add(a);
                uv.Add(new Vector2(.5f+a.x*1.57f,.5f+a.y*1.57f));
                return v.Count-1;
            }
            void Uc(int a,int b,int c,int m)
            {
                t[m].Add(a); t[m].Add(b); t[m].Add(c);
            }
            void Dort(Vector3 a,Vector3 b,Vector3 c,Vector3 d,int m)
            {
                int i=Nokta(a);Nokta(b);Nokta(c);Nokta(d);
                Uc(i,i+1,i+2,m); Uc(i,i+2,i+3,m);
            }
            // Merkezden kenara kesit. Yan yana halkalar aynı sınırı paylaşır.
            void Torna(Vector3 merkez,int n,int malzeme,params (float r,float z)[] halkalar)
            {
                int onceki=0;
                bool tek=false;
                for(int a=0;a<halkalar.Length;a++)
                {
                    var (r,z)=halkalar[a];
                    int ilk=v.Count;
                    if(r==0f)Nokta(merkez+Vector3.forward*z);
                    else for(int j=0;j<n;j++)
                    {
                        float teta=j*2*Mathf.PI/n;
                        Nokta(merkez+new Vector3(r*Mathf.Cos(teta),r*Mathf.Sin(teta),z));
                    }
                    if(a>0)for(int j=0;j<n;j++)
                    {
                        int k=(j+1)%n;
                        if(tek)Uc(onceki,ilk+j,ilk+k,malzeme);
                        else if(r==0f)Uc(onceki+j,ilk,onceki+k,malzeme);
                        else
                        {
                            Uc(onceki+j,ilk+j,ilk+k,malzeme);
                            Uc(onceki+j,ilk+k,onceki+k,malzeme);
                        }
                    }
                    onceki=ilk;tek=r==0;
                }
            }
            // Merkezde demir göbek, kenarda ahşabı saran çift pahlı demir kuşak.
            Torna(Vector3.zero,56,0,(0,.197f),(.022f,.193f),(.045f,.182f),
                (.062f,.164f),(.068f,.149f),(.075f,.147f),(.079f,.15f),
                (.092f,.15f),(.099f,.141f),(.1f,.137f));
            Torna(Vector3.zero,56,1,(.1f,.137f),(.249f,.137f));
            Torna(Vector3.zero,56,0,(.249f,.137f),(.255f,.146f),(.281f,.146f),
                (.29f,.137f),(.29f,.112f),(.282f,.104f),(.253f,.104f),(.249f,.113f));
            Torna(Vector3.zero,56,2,(.249f,.113f),(0,.113f));
            for(int k=0;k<2;k++)
            {
                int sayi=k==0?8:24;
                float yari=k==0?.085f:.268f;
                for(int j=0;j<sayi;j++)
                {
                    float a=j*2*Mathf.PI/sayi;
                    Torna(new Vector3(Mathf.Cos(a)*yari,Mathf.Sin(a)*yari,k==0?.15f:.146f),
                        8,0,(0,.006f),(.005f,.004f),(.007f,-.001f));
                }
            }
            // Arka yüzü güçlendiren iki bant ve dövme merkez tutamağı.
            void Kutu(float x,float y,float z,float en,float boy,float derinlik,int m)
            {
                var o=new Vector3(x,y,z);
                var a=Vector3.right*en*.5f;var b=Vector3.up*boy*.5f;var c=Vector3.forward*derinlik*.5f;
                for(int j=0;j<3;j++)
                {
                    Dort(o+c-a-b,o+c+a-b,o+c+a+b,o+c-a+b,m);
                    Dort(o-c-a-b,o-c-a+b,o-c+a+b,o-c+a-b,m);
                    (a,b,c)=(b,c,a);
                }
            }
            foreach(int i in new[]{-1,1})
            {
                Kutu(0,i*.095f,.109f,.439f,.033f,.01f,0);
                Kutu(0,i*.095f,.053f,.031f,.018f,.108f,0);
            }
            for(int j=0;j<12;j++)
            {
                Vector3 Sap(int n,float y)=>new Vector3(.016f*Mathf.Cos(n*Mathf.PI/6),y,.016f*Mathf.Sin(n*Mathf.PI/6));
                Dort(Sap(j,-.094f),Sap(j,.094f),Sap(j+1,.094f),Sap(j+1,-.094f),2);
            }
            var sonuc=new Mesh{name="Ahşap Kalkan"};
            sonuc.SetVertices(v);sonuc.SetUVs(0,uv);
            sonuc.subMeshCount=t.Length;
            for(int j=0;j<t.Length;j++)sonuc.SetTriangles(t[j],j);
            sonuc.RecalculateNormals();sonuc.RecalculateBounds();
            return sonuc;
        }
    }
}
