using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    // Savaş kimliğindeki club, axe ve scythe için avuç merkezli, metre ölçekli ağlar.
    static class DusmanSilahi
    {
        public static Mesh Olustur(string tur)
        {
            var v=new List<Vector3>();
            var t=new List<int>[tur=="staff"?5:4];
            for(int i=0;i<t.Length;i++)t[i]=new List<int>();
            void Yuz(Vector3 a,Vector3 b,Vector3 c,int m)
            {
                if(Vector3.Cross(b-a,c-a).sqrMagnitude<1e-15f)return;
                int k=v.Count;
                v.Add(a); v.Add(b); v.Add(c);
                t[m].Add(k);t[m].Add(k+1);t[m].Add(k+2);
            }
            void Dort(Vector3 a,Vector3 b,Vector3 c,Vector3 d,int m)
            {
                Yuz(a,b,c,m);Yuz(a,c,d,m);
            }
            void Sap(float y0,float r0,float y1,float r1,int boya)
            {
                Vector3 P(float y,float r,int j)=>new Vector3(Mathf.Cos(j*Mathf.PI/6)*r,y,Mathf.Sin(j*Mathf.PI/6)*r);
                for(int j=0;j<12;j++)
                    Dort(P(y0,r0,j),P(y1,r1,j),P(y1,r1,j+1),P(y0,r0,j+1),boya);
            }
            bool topuz=tur=="club" || tur=="mace", uzun=tur=="scythe", asa=tur=="staff";
            float dip=asa?-.51f:uzun?-.29f:-.155f;
            float h=asa?.91f:uzun?1.03f:topuz?.57f:.69f;
            Sap(dip-.047f,0,dip,.039f,2);
            Sap(dip,.039f,dip+.021f,.026f,1);
            Sap(dip+.021f,.026f,.121f,.021f,3);
            Sap(.121f,.021f,.132f,.032f,2);
            Sap(.132f,.032f,.158f,.032f,1);
            Sap(.158f,.032f,.17f,.023f,2);
            Sap(.17f,.023f,h-.11f,.03f,3);
            Sap(h-.11f,.03f,h-.084f,.048f,2);
            if(asa)
            {
                Sap(h-.084f,.048f,h-.038f,.037f,1);
                Sap(h-.038f,.037f,h,.062f,2);
                Sap(h,.062f,h+.018f,.079f,2);
                Sap(h+.018f,.079f,h+.04f,.038f,1);
                Sap(h+.04f,.038f,h+.13f,.08f,4);
                Sap(h+.13f,.08f,h+.255f,0,4);
            }
            else
            {
                Sap(h-.084f,.048f,h+.079f,.049f,1);
                Sap(h+.079f,.049f,h+.096f,.043f,2);
                Sap(h+.096f,.043f,h+.16f,0,0);
            }
            // Kesici ağız, omurga ve koyu yanaklar kapalı kesitlerle birleşir.
            void Kanat(int adet,(float mesafe,float alt,float sirt,float ust,float kalinlik)[] kesit)
            {
                for(int j=0;j<adet;j++)
                {
                    var r=Quaternion.Euler(0,360f*j/adet,0);
                    Vector3 Nokta(int i,int k)
                    {
                        var a=kesit[i];
                        float y=k==0?a.alt:k==2?a.ust:a.sirt;
                        return r*new Vector3(a.mesafe,h+y,k==1?a.kalinlik:k==3?-a.kalinlik:0);
                    }
                    for(int i=1;i<kesit.Length;i++)
                        for(int k=0;k<4;k++)
                            Dort(Nokta(i-1,k),Nokta(i,k),Nokta(i,(k+1)%4),Nokta(i-1,(k+1)%4),
                                i==kesit.Length-1 ? 0 : i==1 ? 2 : k==1||k==2 ? 1 : 0);
                }
            }
            if(asa) Kanat(4,new[]{
                (.029f,-.054f,-.02f,.002f,.012f),(.069f,-.022f,.016f,.055f,.019f),
                (.111f,.04f,.086f,.192f,.015f),(.125f,.172f,.208f,.238f,.009f),
                (.129f,.26f,.26f,.26f,0f)});
            else if(tur=="mace") Kanat(6,new[]{
                (.031f,-.064f,.015f,.091f,.017f),(.082f,-.106f,.013f,.107f,.02f),
                (.116f,-.083f,.01f,.079f,.013f),(.135f,-.061f,.009f,.047f,.003f)});
            else if(topuz) Kanat(7,new[]{
                (.033f,-.085f,.01f,.077f,.015f),(.075f,-.065f,.009f,.072f,.021f),
                (.102f,-.042f,.006f,.055f,.013f),(.137f,.014f,.014f,.014f,0f)});
            else if(uzun) Kanat(1,new[]{
                (.032f,-.055f,.02f,.072f,.028f),(.092f,-.064f,.048f,.122f,.029f),
                (.18f,-.026f,.066f,.132f,.023f),(.29f,-.018f,.048f,.11f,.021f),
                (.41f,-.046f,.007f,.064f,.014f),(.53f,-.1f,-.067f,-.019f,.008f),
                (.66f,-.19f,-.19f,-.19f,0f)});
            else Kanat(2,new[]{
                (.03f,-.038f,.006f,.052f,.025f),(.082f,-.046f,.009f,.069f,.032f),
                (.119f,-.086f,.008f,.094f,.026f),(.173f,-.136f,.007f,.127f,.016f),
                (.205f,-.154f,.008f,.14f,0f)});
            var mesh=new Mesh{name="Savaş "+tur,subMeshCount=t.Length};
            mesh.SetVertices(v);
            for(int i=0;i<t.Length;i++)mesh.SetTriangles(t[i],i,false);
            mesh.RecalculateNormals();mesh.RecalculateBounds();
            return mesh;
        }
    }
}
