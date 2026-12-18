using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    // w:sword:0. Pivot kabzanın ortasında, +Y uca, +X ağızlara doğru. Ölçüler metre.
    static class KisaKilic
    {
        public static Mesh Olustur()
        {
            var v=new List<Vector3>();
            var t=new[]{new List<int>(),new List<int>(),new List<int>(),new List<int>()};
            void Yuz(Vector3 a,Vector3 b,Vector3 c,int boya)
            {
                int i=v.Count;
                v.Add(a);v.Add(b);v.Add(c);
                t[boya].Add(i);t[boya].Add(i+1);t[boya].Add(i+2);
            }
            void Dort(Vector3 a,Vector3 b,Vector3 c,Vector3 d,int boya)
            {
                Yuz(a,b,c,boya);Yuz(c,d,a,boya);
            }
            // Ayrı ağız pahı, omuz, oluk eğimi ve ortada alçak kanal.
            float[] x={-1,-.69f,-.27f,-.16f,.16f,.27f,.69f,1};
            float[] z={0,.76f,1,.58f,.58f,1,.76f,0};
            int[] renk={0,1,0,1,0,1,0};
            var kesit=new (float h,float en,float d)[]{
                (.084f,.037f,.009f),(.128f,.04f,.009f),(.465f,.034f,.007f),
                (.527f,.027f,.006f),(.583f,.011f,.003f)};
            foreach(int taraf in new[]{1,-1})
            {
                Vector3 Nokta(int k,int i)
                {
                    var s=kesit[k];
                    return new Vector3(x[i]*s.en*taraf,s.h,z[i]*s.d*taraf);
                }
                for(int j=0;j<7;j++)
                {
                    int k=0;
                    for(;k<kesit.Length-1;k++)
                        Dort(Nokta(k,j),Nokta(k,j+1),Nokta(k+1,j+1),Nokta(k+1,j),renk[j]);
                    Yuz(Nokta(k,j),Nokta(k,j+1),new Vector3(0,.616f,0),renk[j]);
                }
            }
            // Dövme bronz balçak, iki yanda yukarı kıvrılan kanatlar.
            var kol=new (float x,float y,float r,float d)[]{
                (0,.081f,.024f,.025f),(.028f,.081f,.017f,.018f),
                (.072f,.086f,.009f,.012f),(.097f,.095f,.015f,.015f),(.104f,.096f,.009f,.011f)};
            foreach(int side in new[]{1,-1})
            {
                Vector3 Kanat(int k,int j)
                {
                    var a=kol[k];float r=j*Mathf.PI/4;
                    return new Vector3(a.x*side,a.y+Mathf.Cos(r)*a.r,Mathf.Sin(r)*a.d*side);
                }
                for(int i=0;i<8;i++)
                {
                    for(int j=0;j<kol.Length-1;j++) Dort(Kanat(j,i),Kanat(j,i+1),Kanat(j+1,i+1),Kanat(j+1,i),2);
                    Yuz(Kanat(4,i),Kanat(4,i+1),new Vector3(.104f*side,.096f,0),2);
                }
            }
            // Her bilezik komşusuyla aynı halkada birleşir. Üst üste binen kapak yok.
            var sap=new List<(float y,float r,int m)>{(-.119f,0,2),(-.114f,.021f,2),
                (-.105f,.026f,2),(-.1f,.026f,1),(-.082f,.016f,2),(-.076f,.018f,2),(-.072f,.014f,2)};
            for(int j=0;j<9;j++)
            {
                float y=-.072f+j*.014f;
                sap.Add((y+.003f,.0165f,3));sap.Add((y+.014f,.014f,3));
            }
            sap.Add((.058f,.018f,2));sap.Add((.07f,.018f,2));
            Vector3 Halka(int k,int j)
            {
                var a=sap[k];float r=j*Mathf.PI/6;
                return new Vector3(a.r*Mathf.Cos(r),a.y,a.r*Mathf.Sin(r));
            }
            for(int j=0;j<12;j++)
            {
                Yuz(Halka(0,j),Halka(1,j),Halka(1,j+1),2);
                for(int k=1;k<sap.Count-1;k++)
                    Dort(Halka(k,j),Halka(k+1,j),Halka(k+1,j+1),Halka(k,j+1),sap[k+1].m);
            }
            var mesh=new Mesh{name="Kısa Kılıç"};
            mesh.SetVertices(v);
            mesh.subMeshCount=t.Length;
            for(int i=0;i<t.Length;i++)mesh.SetTriangles(t[i],i);
            mesh.RecalculateNormals();
            mesh.RecalculateBounds();
            return mesh;
        }
    }
}
