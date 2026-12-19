using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    // w:sword:0. Pivot kabzanın ortasında, +Y uca, +X ağızlara doğru. Ölçüler metre.
    static class KisaKilic
    {
        public static Mesh Olustur(bool uzun=false)
        {
            var v=new List<Vector3>();
            var t=new[]{new List<int>(),new List<int>(),new List<int>(),new List<int>()};
            if(uzun)System.Array.Resize(ref t,5);
            if(uzun)t[4]=new List<int>();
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
            if(uzun)
            {
                kesit=new (float,float,float)[]{
                    (.084f,.055f,.014f),(.151f,.064f,.014f),(.195f,.049f,.013f),
                    (.237f,.056f,.013f),(.735f,.052f,.013f),(.902f,.043f,.009f),(.992f,.022f,.006f)};
                x=new[]{-1f,-.75f,-.37f,-.30f,.30f,.37f,.75f,1f};
            }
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
                    Yuz(Nokta(k,j),Nokta(k,j+1),new Vector3(0,uzun?1.069f:.616f,0),renk[j]);
                }
                if(uzun)
                {
                    // Oluk üzerindeki mavi mine element hasarı ya da büyü parıltısı vermez.
                    // Oyma ayrı üçgenlerdedir, kanal tabanının 1 mm önünde kalır.
                    void Ciz(float x1,float y1,float x2,float y2)
                    {
                        var d=new Vector2(y2-y1,x1-x2).normalized*.0023f;
                        Vector3 P(float u,float h,int j)=>new Vector3((u+d.x*j)*taraf,h+d.y*j,.0086f*taraf);
                        Dort(P(x1,y1,1),P(x2,y2,1),P(x2,y2,-1),P(x1,y1,-1),4);
                    }
                    for(int j=0;j<5;j++)
                    {
                        float y=.26f+j*.091f;
                        Ciz(0,y,0,y+.053f);
                        Ciz(-.011f,y+.036f,0,y+.053f);
                        Ciz(0,y+.053f,.011f,y+.036f);
                        if(j%2==0)Ciz(0,y+.008f,.011f,y+.021f);
                        else Ciz(-.011f,y+.021f,0,y+.008f);
                    }
                }
            }
            // Dövme bronz balçak, iki yanda yukarı kıvrılan kanatlar.
            var kol=new (float x,float y,float r,float d)[]{
                (0,.081f,.024f,.025f),(.028f,.081f,.017f,.018f),
                (.072f,.086f,.009f,.012f),(.097f,.095f,.015f,.015f),(.104f,.096f,.009f,.011f)};
            if(uzun)kol=new (float,float,float,float)[]{
                (0,.09f,.032f,.037f),(.054f,.09f,.026f,.028f),
                (.123f,.076f,.011f,.017f),(.162f,.108f,.018f,.019f),(.176f,.143f,.009f,.01f)};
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
                    Yuz(Kanat(4,i),Kanat(4,i+1),new Vector3(kol[4].x*side,kol[4].y,0),2);
                }
            }
            // Her bilezik komşusuyla aynı halkada birleşir. Üst üste binen kapak yok.
            var sap=new List<(float y,float r,int m)>{(-.119f,0,2),(-.114f,.021f,2),
                (-.105f,.026f,2),(-.1f,.026f,1),(-.082f,.016f,2),(-.076f,.018f,2),(-.072f,.014f,2)};
            int fazladan=uzun?12:0;
            if(uzun)for(int k=0;k<sap.Count;k++)sap[k]=(sap[k].y-.014f*fazladan,sap[k].r*1.22f,sap[k].m);
            for(int j=0;j<9+fazladan;j++)
            {
                float y=-.072f+(j-fazladan)*.014f;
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
            var mesh=new Mesh{name=uzun?"Çift El Kılıç":"Kısa Kılıç"};
            mesh.SetVertices(v);
            mesh.subMeshCount=t.Length;
            for(int i=0;i<t.Length;i++)mesh.SetTriangles(t[i],i);
            mesh.RecalculateNormals();
            mesh.RecalculateBounds();
            return mesh;
        }
    }
}
