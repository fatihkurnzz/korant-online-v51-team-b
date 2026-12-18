using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Korant.Savas
{
    // Dekor savaşın rastgelelik kaynağına veya hareket alanına dokunmaz.
    // Birleştirilmiş ağ ve doku yalnız yüklemede oluşturulur.
    internal sealed class GecitArazisi
    {
        internal enum Ortam { Koru, Kale, Ocak, Ova, Guz, Sis, Mabet }
        readonly System.Random rnd = new System.Random(6143);
        readonly List<Vector3> v = new List<Vector3>(21000);
        readonly List<Color32> renk = new List<Color32>(21000);
        readonly List<int> uc = new List<int>(84000);
        readonly Color tas = new Color(.165f,.155f,.132f,.5f);
        readonly Color yosun = new Color(.078f,.097f,.037f,.5f);
        readonly Color kabuk = new Color(.068f,.041f,.021f,.5f);
        readonly Color altin = new Color(.43f,.219f,.043f,.5f);
        readonly Color ates = new Color(1f,.24f,.028f,1f);
        readonly Ortam ortam;
        internal static Ortam Sec(string kip, bool kurt, int bolge, bool boss)
        {
            if (kurt || kip=="worm") return Ortam.Koru;
            if (kip=="stage" && boss) return Ortam.Ocak;
            if (kip=="stage") return bolge switch {
                1=>Ortam.Ova, 2=>Ortam.Ocak, 3=>Ortam.Guz, 4=>Ortam.Sis, _=>Ortam.Kale
            };
            return kip switch {
                "nobet" or "rift" => Ortam.Mabet,
                "well" => Ortam.Sis,
                "depth" or "baskin" or "kule" or "seal" => Ortam.Ocak,
                "clanboss" => Ortam.Ova,
                _ => Ortam.Kale
            };
        }
        bool Orman => ortam==Ortam.Koru || ortam==Ortam.Guz || ortam==Ortam.Sis || ortam==Ortam.Ova;
        float R(float ilk,float son) => Mathf.Lerp(ilk,son,(float)rnd.NextDouble());
        static Vector3 Yon(float aci) => new Vector3(Mathf.Cos(aci),0,Mathf.Sin(aci));
        static Color Ton(Color c,float k) => new Color(c.r*k,c.g*k,c.b*k,c.a);

        internal GecitArazisi(Ortam tip) { ortam=tip; }

        int Ekle(Vector3 p,Color c) { v.Add(p); renk.Add(c); return v.Count-1; }
        void Uc(int a,int b,int c) { uc.Add(a); uc.Add(b); uc.Add(c); }
        void Dort(int a,int b,int c,int d) { Uc(a,b,c); Uc(a,c,d); }

        // Dairesel kesitli gövdeler, taş basamaklar ve düzensiz kaya katları.
        void Kat(Vector3 p,float taban,float tepe,float boy,Color c,int n,float asinma=0,float ez=1)
        {
            int ilk=v.Count;
            for(int i=0;i<n;i++)
            {
                var yon=Yon(i*Mathf.PI*2/n);
                yon.z*=ez;
                float k=1+R(-asinma,asinma);
                Ekle(p+taban*k*yon,Ton(c,.61f*k));
                Ekle(p+tepe*k*yon+Vector3.up*boy*(1+R(-asinma,asinma)*.5f),Ton(c,k));
            }
            int merkez=Ekle(p+boy*Vector3.up,Ton(c,1.08f));
            for(int i=0;i<n;i++)
            {
                int a=ilk+2*i,b=ilk+2*((i+1)%n);
                Dort(a,a+1,b+1,b);
                Uc(merkez,b+1,a+1);
            }
        }

        void Kaya(Vector3 p,float r)
        {
            float h=r*R(.55f,1.28f);
            float ez=R(.65f,1.2f);
            int ilk=v.Count;
            var c=Ton(tas,R(.48f,.95f));
            var ust=Orman ? Color.Lerp(c,yosun,R(.18f,.78f)) : c;
            const int n=9;
            for(int i=0;i<n;i++)
            {
                var t=Yon((i+R(-.26f,.26f))*(2*Mathf.PI/n))*r*R(.79f,1.13f);
                t.z*=ez;
                Ekle(p+t-Vector3.up*.3f,Ton(c,.3f));
                Ekle(p+t*R(.73f,1.04f)+Vector3.up*h*R(.35f,.73f),Ton(c,R(.48f,1)));
                Ekle(p+t*R(.27f,.66f)+Vector3.up*h*R(.78f,1.05f),ust);
            }
            int orta=Ekle(p+Vector3.up*h*1.1f,ust);
            for(int i=0;i<n;i++)
            {
                int a=ilk+i*3,b=ilk+((i+1)%n)*3;
                Dort(a,a+1,b+1,b); Dort(a+1,a+2,b+2,b+1); Uc(orta,b+2,a+2);
            }
        }

        void Cam(Vector3 p,float h)
        {
            Kat(p,h*.036f,.035f,h*.92f,kabuk,7,.12f);
            var ton=Ton(ortam==Ortam.Guz ? new Color(.32f,.059f,.012f,.5f) :
                new Color(.021f,.068f,.044f,.5f),R(.62f,1.4f));
            float bas=R(.14f,.34f);
            for(int i=0;i<8;i++)
            {
                float a=i/8f;
                var kok=p+Vector3.up*h*Mathf.Lerp(bas,.96f,a);
                int n=9-i/3;
                for(int j=0;j<n;j++)
                {
                    var yon=Yon(j*6.283185f/n+i*1.8f);
                    float boy=R(.127f,.222f)*h*(1-.81f*a);
                    var en=Vector3.Cross(yon,Vector3.up)*boy*.48f;
                    var tip=kok+yon*boy-Vector3.up*boy*R(.16f,.44f);
                    var omuz=Vector3.Lerp(kok,tip,.68f);
                    float z=R(.48f,1.17f);
                    var c=Ton(ton,z);
                    int k=Ekle(kok+Vector3.up*boy*.48f,Ton(c,.53f));
                    Ekle(omuz+en,Ton(c,.78f));
                    Ekle(tip,c);
                    Ekle(omuz-en,Ton(c,.78f));
                    Ekle(omuz+Vector3.up*boy*.26f,Ton(c,1.46f));
                    Uc(k,k+4,k+3); Uc(k,k+1,k+4); Uc(k+4,k+1,k+2); Uc(k+4,k+2,k+3);
                }
            }
        }

        void Sutun(Vector3 p,float h,bool mesale)
        {
            Color c=Ton(tas,.78f);
            Kat(p,.76f,.7f,.25f,c,8);
            Kat(p+Vector3.up*.24f,.67f,.54f,.31f,tas,8);
            int s=Mathf.Max(1,Mathf.RoundToInt(h/.65f));
            for(int i=0;i<s;i++)
            {
                var q=p+Vector3.up*(.55f+i*h/s);
                Kat(q,.48f,.455f,h/s-.013f,Ton(tas,R(.72f,1.08f)),8,.026f);
            }
            Vector3 t=p+Vector3.up*(h+.55f);
            Kat(t,.49f,.62f,.18f,c,8);
            Kat(t+Vector3.up*.18f,.62f,.6f,.09f,altin,8);
            Kat(t+Vector3.up*.27f,.63f,.66f,.18f,tas,8);
            if(!mesale)return;
            var kap=t+Vector3.up*.45f;
            Kat(kap,.26f,.5f,.27f,kabuk,12);
            Kat(kap+Vector3.up*.26f,.5f,.52f,.052f,altin,12);
            for(int j=0;j<9;j++)
                Kat(kap+Vector3.up*.3f+Yon(j*2.4f)*R(0,.29f),.126f,.012f,R(.21f,.73f),ates,5,.32f);
        }

        void Ot(Vector3 p,float h)
        {
            for(int k=0;k<7;k++)
            {
                var yon=Yon(R(0,6.283f));
                var z=Vector3.Cross(yon,Vector3.up)*.026f;
                var alt=p+yon*R(.04f,.17f);
                var u=Ton(yosun,R(.44f,1.25f));
                int a=Ekle(alt+z,Ton(u,.21f));
                Ekle(alt-z,Ton(u,.21f));
                Ekle(alt+yon*R(.08f,.25f)+Vector3.up*h*R(.38f,1.1f),u);
                Uc(a,a+1,a+2);
            }
        }

        internal Mesh Kur(int kayaSayisi)
        {
            for(int i=0;i<4;i++) Ekle(new Vector3(i<2?-50:50,0,i==1||i==2?50:-50),Color.clear);
            Dort(0,1,2,3);
            // Açık ön kenar, tepeden bakan kameranın arkasına uzun nesne gelmesini engeller.
            for(int i=0;i<kayaSayisi*3;i++)
            {
                var p=Yon(R(-1f,2.36f))*R(8.7f,16.4f);
                Kaya(p,R(.62f,2.34f));
            }
            for(int i=0;i<160;i++)
            {
                var p=Yon(R(0,6.283f))*R(5.8f,10.4f);
                Kaya(p,R(.075f,.53f));
            }
            if(Orman)
            {
                for(int i=0;i<(ortam==Ortam.Ova ? 14:53);i++)
                    Cam(Yon(R(-1.1f,2.45f))*R(10.2f,21f),R(5f,11.4f));
                for(int i=0;i<270;i++) Ot(Yon(R(0,6.283f))*R(4.9f,10.2f),R(.11f,.62f));
            }
            else
            {
                if (ortam==Ortam.Mabet)
                    for(int i=0;i<27;i++)
                    {
                        var pos=Yon(R(-1.2f,2.6f))*R(8.2f,11f);
                        Kat(pos,.42f,.018f,R(1.8f,4.8f),new Color(.06f,.54f,1,1),5,.24f);
                    }
                for(int i=0;i<13;i++)
                    Sutun(Yon(-.93f+i*.2618f)*12.65f,R(4,8),i%3==0);
            }
            foreach(float aci in new[]{-.37f,.18f,1.43f,1.98f})
                Sutun(Yon(aci)*8.6f,aci>0 && aci<1.6f ? 1.02f : 3.38f,true);
            var ag=new Mesh { name="Korant · "+ortam };
            if(v.Count>65535) ag.indexFormat=IndexFormat.UInt32;
            ag.SetVertices(v); ag.SetColors(renk); ag.SetTriangles(uc,0);
            ag.RecalculateNormals(); ag.RecalculateBounds();
            ag.UploadMeshData(true);
            return ag;
        }
    }
}
