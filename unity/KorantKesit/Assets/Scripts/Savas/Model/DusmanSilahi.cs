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
                // Kesit içindeki komşu yüzler aynı normali kullanır.
                // Bilezik pahını ve omuzları ayrı kesitte keskin tut.
                const int n=16;
                int ilk=v.Count;
                int k0=r0>0?n:1, k1=r1>0?n:1;
                void Halka(float y,float r,int sayi)
                {
                    for(int j=0;j<sayi;j++)
                    {
                        float aci=2*j*Mathf.PI/n;
                        v.Add(new Vector3(Mathf.Cos(aci)*r,y,Mathf.Sin(aci)*r));
                    }
                }
                Halka(y0,r0,k0);Halka(y1,r1,k1);
                var dst=t[boya];
                for(int j=0;j<n;j++)
                {
                    int u=ilk+j%k0,w=ilk+(j+1)%k0;
                    int a=ilk+k0+j%k1,b=ilk+k0+(j+1)%k1;
                    if(a!=b){dst.Add(u);dst.Add(a);dst.Add(b);}
                    if(u!=w){dst.Add(u);dst.Add(b);dst.Add(w);}
                }
            }
            bool topuz=tur=="club" || tur=="mace", uzun=tur=="scythe", asa=tur=="staff";
            bool mizrak=tur=="spear";
            float dip=asa?-.51f:mizrak?-.42f:uzun?-.29f:-.155f;
            float h=asa?.91f:mizrak?.976f:uzun?1.03f:topuz?.57f:.69f;
            Sap(dip-.047f,0,dip,.039f,2);
            Sap(dip,.039f,dip+.021f,.026f,1);
            Sap(dip+.021f,.026f,.121f,.021f,3);
            Sap(.121f,.021f,.132f,.032f,2);
            Sap(.132f,.032f,.158f,.032f,1);
            Sap(.158f,.032f,.17f,.023f,2);
            // Sapın tunç boğumları ve kabza sargısı gövdenin bir parçası.
            for(int i=0;i<6;i++)
            {
                float y=.17f+(h-.28f)*i/6;
                float son=.17f+(h-.28f)*(i+1)/6;
                float r=.023f+.007f*i/6;
                int m=i%3==0?2:1;
                Sap(y,r,y+.004f,r+.004f,m);
                Sap(y+.004f,r+.004f,y+.011f,r+.004f,m);
                Sap(y+.011f,r+.004f,y+.014f,r,m);
                Sap(y+.014f,r,son,.023f+.007f*(i+1)/6,3);
            }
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
            else if(mizrak)
            {
                Sap(h-.084f,.048f,h-.052f,.029f,1);
                Sap(h-.052f,.029f,h-.04f,.039f,2);
                Sap(h-.04f,.039f,h+.015f,.026f,1);
                Sap(h+.015f,.026f,h+.241f,0,0);
            }
            else if(topuz)
            {
                Sap(h-.084f,.048f,h-.069f,.065f,2);
                Sap(h-.069f,.065f,h-.043f,.074f,1);
                Sap(h-.043f,.074f,h-.032f,.079f,2);
                Sap(h-.032f,.079f,h+.034f,.078f,1);
                Sap(h+.034f,.078f,h+.048f,.075f,2);
                Sap(h+.048f,.075f,h+.079f,.064f,1);
                Sap(h+.079f,.064f,h+.095f,.053f,2);
                Sap(h+.095f,.053f,h+.102f,.034f,1);
                Sap(h+.102f,.034f,h+.18f,0,0);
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
                                i==kesit.Length-1 ? 0 : i==1 ? 2 : 1);
                    int son=kesit.Length-1;
                    if(kesit[son].kalinlik>0f)
                        Dort(Nokta(son,0),Nokta(son,3),Nokta(son,2),Nokta(son,1),0);
                }
            }
            if(asa) Kanat(4,new[]{
                (.029f,-.054f,-.02f,.002f,.012f),(.069f,-.022f,.016f,.055f,.019f),
                (.111f,.04f,.086f,.192f,.015f),(.125f,.172f,.208f,.238f,.009f),
                (.129f,.26f,.26f,.26f,0f)});
            else if(mizrak) Kanat(2,new[]{
                (.005f,-.018f,.005f,.252f,.024f),(.044f,-.028f,.023f,.163f,.016f),
                (.064f,-.054f,.014f,.089f,.009f),(.078f,-.076f,.01f,.024f,0f)});
            else if(tur=="mace") Kanat(6,new[]{
                (.031f,-.064f,.015f,.091f,.017f),(.082f,-.106f,.013f,.107f,.02f),
                (.116f,-.083f,.01f,.079f,.013f),(.135f,-.061f,.009f,.047f,.003f)});
            else if(topuz) Kanat(6,new[]{
                (.048f,-.067f,.004f,.072f,.021f),(.085f,-.079f,.007f,.083f,.027f),
                (.096f,-.072f,.008f,.077f,.023f),(.107f,-.031f,.01f,.046f,.017f),
                (.164f,.015f,.015f,.015f,0f)});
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
