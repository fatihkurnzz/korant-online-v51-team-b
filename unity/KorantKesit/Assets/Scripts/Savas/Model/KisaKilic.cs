using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    // w:sword:0. Pivot kabzanın ortasında, +Y uca, +X ağızlara doğru. Ölçüler metre.
    static class KisaKilic
    {
        public static Mesh Olustur(bool uzun=false) => Kur(uzun,false,false);
        internal static Mesh Muhafiz(bool kor) => Kur(false,true,kor);

        static Mesh Kur(bool uzun,bool muhafiz,bool kor)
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
            if(muhafiz)
            {
                // Sağ elin bağ noktası sabit. Marven'in uç konumu önceki
                // .616 × 1.68 m kılıçla aynı, kabza esnetilmez.
                kesit=new (float,float,float)[]{
                    (.084f,.060f,.017f),(.145f,.079f,.018f),(.225f,.052f,.015f),
                    (.256f,.065f,.014f),(.309f,.054f,.014f),(.755f,.046f,.012f),
                    (.864f,.032f,.009f),(.908f,.020f,.006f)};
                x=new[]{-1f,-.77f,-.33f,-.21f,.21f,.33f,.77f,1f};
                renk=new[]{0,1,2,kor?0:1,2,1,0};
                if(!kor)
                    for(int i=0;i<kesit.Length;i++)
                    {
                        var a=kesit[i];
                        kesit[i]=(.084f+(a.h-.084f)*1.094f,a.en*1.09f,a.d);
                    }
            }
            float uc=uzun?1.069f:muhafiz?(kor?.953f:1.03488f):.616f;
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
                    Yuz(Nokta(k,j),Nokta(k,j+1),new Vector3(0,uc,0),renk[j]);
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
            if(muhafiz)kol=new (float,float,float,float)[]{
                (0,.092f,.036f,.040f),(.062f,.094f,.032f,.030f),
                (.114f,.070f,.015f,.017f),(.158f,.128f,.024f,.021f),(.181f,.189f,.004f,.006f)};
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
            int fazladan=uzun?12:muhafiz?4:0;
            if(uzun || muhafiz)for(int k=0;k<sap.Count;k++)sap[k]=(sap[k].y-.014f*fazladan,sap[k].r*1.22f,sap[k].m);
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
            var mesh=new Mesh{name=muhafiz?(kor?"Köz Muhafızı":"Marven Çeliği"):uzun?"Çift El Kılıç":"Kısa Kılıç"};
            mesh.SetVertices(v);
            mesh.subMeshCount=t.Length;
            for(int i=0;i<t.Length;i++)mesh.SetTriangles(t[i],i);
            mesh.RecalculateNormals();
            mesh.RecalculateBounds();
            return mesh;
        }

        // F08, F13 ve F14. Hançerin sapı +Y, katarın yatay tutamağı +X.
        // Eksenlerin kesişimi üçünde de aynı avuç merkezi.
        internal static Mesh Hancer(bool katar,bool avci)
        {
            var v=new List<Vector3>(1900);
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
            // Değişken orta sırt, iki yan kanal ve ağız pahları.
            var hat=katar ? new (float y,float x,float en)[]{
                (.070f,0,.051f),(.094f,0,.052f),(.112f,0,.041f),(.195f,0,.036f),
                (.253f,0,.027f),(.300f,0,.014f)}
                : avci ? new (float,float,float)[]{
                (.077f,0,.028f),(.105f,.002f,.031f),(.118f,.004f,.035f),(.134f,.008f,.031f),
                (.264f,.007f,.032f),(.298f,.006f,.028f),(.345f,-.003f,.019f)}
                : new (float,float,float)[]{
                (.072f,0,.029f),(.104f,.001f,.027f),(.114f,.002f,.033f),(.130f,0,.029f),
                (.178f,-.004f,.027f),(.204f,-.002f,.039f),(.232f,.008f,.034f),
                (.264f,.012f,.027f),(.278f,.01f,.029f),(.307f,.005f,.021f),(.330f,-.003f,.013f)};
            float[] xs={-1,-.64f,-.26f,-.12f,0,.12f,.26f,.64f,1};
            float[] zs={0,.72f,.58f,.87f,1,.87f,.58f,.72f,0};
            Vector3 L(int i,int j,int yan)
            {
                var (y,x,en)=hat[i];
                return new Vector3(x+en*xs[j],y,yan*zs[j]*Mathf.Min(.010f,.32f*en));
            }
            var uc=new Vector3(katar?0:-.022f,katar?.347f:avci?.392f:.367f,0);
            for(int yan=-1;yan<=1;yan+=2)
            for(int j=0;j<8;j++)
            {
                int a=yan>0?j:j+1,b=yan>0?j+1:j;
                int mal=j==0||j==7||j==3||j==4?0:1;
                for(int i=0;i<hat.Length-1;i++)
                    Dort(L(i,a,yan),L(i,b,yan),L(i+1,b,yan),L(i+1,a,yan),mal);
                Yuz(L(hat.Length-1,a,yan),L(hat.Length-1,b,yan),uc,mal);
            }

            // Sekiz yüzlü kesit. Bilezik, kabza ve iki kolun kapalı uçları var.
            void Mil(Vector3 a,Vector3 b,float r,float s,int boya,float ez=1)
            {
                var eksen=(b-a).normalized;
                var yan=Vector3.Cross(eksen,Mathf.Abs(eksen.z)>.99f?Vector3.up:Vector3.forward).normalized;
                var tepe=Vector3.Cross(yan,eksen);
                Vector3 K(int i)
                {
                    float aci=i*Mathf.PI*.25f;
                    return Mathf.Cos(aci)*yan+Mathf.Sin(aci)*ez*tepe;
                }
                for(int j=0;j<8;j++)
                {
                    var u=K(j);var w=K((j+1)%8);
                    Dort(a+r*u,b+s*u,b+s*w,a+r*w,boya);
                    Yuz(a,a+r*u,a+r*w,boya);
                    Yuz(b,b+s*w,b+s*u,boya);
                }
            }
            void Sargi(Vector3 merkez,Vector3 yon,float boy)
            {
                const int n=9;
                for(int i=0;i<n;i++)
                {
                    var p=merkez+yon*((i/(float)n-.5f)*boy);
                    Mil(p,p+yon*(boy/n+.0006f),katar?.011f:.017f,katar?.009f:.0145f,3);
                }
            }
            var orta=Vector3.up*.077f;
            if(katar)
            {
                // İki deri tutamak da kapalı avuçta kalsın.
                Sargi(Vector3.up*.013f,Vector3.right,.150f);
                Sargi(Vector3.down*.015f,Vector3.right,.150f);
                for(int j=-1;j<=1;j+=2)
                {
                    var a=new Vector3(j*.076f,0,0);
                    Mil(a+Vector3.down*.143f,a+Vector3.down*.073f,.003f,.011f,1);
                    Mil(a+Vector3.down*.074f,a+Vector3.up*.080f,.011f,.012f,1);
                    Mil(orta,a+Vector3.up*.077f,.022f,.014f,1,.76f);
                    Mil(a+Vector3.up*.067f,a+Vector3.up*.088f,.016f,.016f,0);
                    foreach(float y in new[]{.013f,-.015f,.077f})
                    {
                        var nokta=a+Vector3.up*y;
                        float r=y>.02f?.017f:.012f;
                        Mil(nokta-Vector3.forward*r,nokta+Vector3.forward*r,.006f,.006f,0);
                    }
                }
            }
            else
            {
                Sargi(Vector3.zero,Vector3.up,.132f);
                Mil(Vector3.down*.093f,Vector3.down*.074f,.008f,.024f,2);
                Mil(Vector3.down*.075f,Vector3.down*.062f,.024f,.018f,1);
                Mil(Vector3.up*.061f,Vector3.up*.090f,.019f,.025f,2);
                for(int j=-1;j<=1;j+=2)
                {
                    var a=new Vector3(j*.051f,.081f,0);
                    var b=new Vector3(j*.072f,avci?.118f:.096f,0);
                    Mil(orta,a,.016f,.010f,2,.80f);
                    Mil(a-j*Vector3.right*.003f,b,.011f,avci?.002f:.013f,2,.77f);
                }
            }
            var mesh=new Mesh{name=katar?"Demir Katar":avci?"Avcı Hançeri":"Kısa Hançer"};
            mesh.SetVertices(v);
            mesh.subMeshCount=t.Length;
            for(int i=0;i<t.Length;i++)mesh.SetTriangles(t[i],i);
            mesh.RecalculateNormals();
            mesh.RecalculateBounds();
            return mesh;
        }
    }
}
