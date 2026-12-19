using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    // Renk sırası kaynak FBX'in sekiz UV hücresine karşılık gelir. Ek parçalar
    // bağ pozunda Spine ve Head uzayına çevrilir, kare başına iş yapılmaz.
    public sealed class SuruGorunumu : MonoBehaviour
    {
        const string Kurt = SinifGorselHaritasi.KulKurdu, Fare = "mob:small_bandicoot";
        readonly struct Tur
        {
            public readonly string Kaynak;
            public readonly int[] Renk;
            public Tur(string kaynak, params int[] renk) { Kaynak = kaynak; Renk = renk; }
        }

        static Tur Sec(string id) => id switch
        {
            "mob:bandicoot" => new Tur(Fare,0x85624d,0x47332b,0xc2a684,0x966448,0x241c1c,0xff9e41,0x762732,0xecd3a1),
            "mob:wild_bandicoot" => new Tur(Fare,0x644d3f,0x382a23,0xba9275,0x85644a,0x23181b,0xffab29,0x801e16,0xdec59c),
            "mob:rabid_bandicoot" => new Tur(Fare,0x6a554e,0x372a29,0xc0908c,0x925d61,0x201b1c,0x9fff84,0x802132,0xe1dda4),
            "mob:dire_wolf" => new Tur(Kurt,0x696e74,0x363841,0xb2b7be,0xffac32,0xd3c5ab,0x282428,0xe5d9c1,0x631728),
            "mob:wolfhound" => new Tur(Kurt,0x675850,0x393134,0xc0a179,0xffbd52,0xb39977,0x292329,0xf1ddb1,0x631520),
            "mob:hell_hound" => new Tur(Kurt,0x473b39,0x221d24,0xf4500b,0xffbf24,0x82503f,0x231a18,0xffad48,0xc03003),
            "mob:gloom_hound" => new Tur(Kurt,0x494154,0x272435,0x9582cc,0xe4daff,0x706578,0x1e1828,0xdfd9fd,0x33184d),
            _ => default
        };

        public static string Kaynak(string id) => Sec(id).Kaynak;
        Texture2D _post, _kor;
        readonly List<Mesh> _ekler = new List<Mesh>(2);

        static Texture2D Doku(string ad) => new Texture2D(8,1,TextureFormat.RGBA32,false,true)
            { name = ad, filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp };

        public void Kur(string id)
        {
            var tur = Sec(id);
            bool kurt = tur.Kaynak == Kurt;
            bool alev = id == "mob:hell_hound", golge = id == "mob:gloom_hound";
            bool yaban = id == "mob:wild_bandicoot", kuduz = id == "mob:rabid_bandicoot";
            bool kemik = id == "mob:wolfhound";
            _post = Doku(id);
            _kor = Doku(id + " kor");
            for (int i=0;i<8;i++)
            {
                int rgb = tur.Renk[i];
                Color ton = new Color32((byte)(rgb>>16),(byte)(rgb>>8),(byte)rgb,255);
                float parlak = i == (kurt ? 3 : 5) ? 1f : i == 2 && (alev || golge) ? .42f : 0;
                _post.SetPixel(i,0,ton.linear);
                _kor.SetPixel(i,0,ton.linear*parlak);
            }
            _post.Apply(false,true);
            _kor.Apply(false,true);
            var govde = GetComponentInChildren<SkinnedMeshRenderer>(true);
            var blok = new MaterialPropertyBlock();
            govde.GetPropertyBlock(blok);
            blok.SetTexture("_BaseMap",_post);
            blok.SetTexture("_EmissionMap",_kor);
            govde.SetPropertyBlock(blok);
            var omurga = System.Array.Find(govde.bones,b => b && b.name == "Spine");
            var bas = System.Array.Find(govde.bones,b => b && b.name == "Head");
            if (!omurga || !bas) return;
            Vector3 on = Vector3.ProjectOnPlane(bas.position-omurga.position,Vector3.up);
            float birim = on.magnitude / (kurt ? .903f : .52f);
            Quaternion yon = Quaternion.LookRotation(on);
            var govdeEk = new Iscilik(omurga, yon, birim);
            int dis = kemik ? 6 : golge ? 0 : alev ? 1 : kurt ? 4 : yaban ? 7 : 1;
            int adet = kurt ? (alev ? 6 : 5) : kuduz ? 7 : 4;
            for(int i=0;i<adet;i++)
            {
                float u = (float)i/(adet-1);
                // Bind pozunda, omurga kökünden gerçek sırt yüzeyine 23–29 cm.
                float z = kurt ? .675f-.55f*u : .397f-.34f*u;
                float h = kurt ? .264f-.066f*u : .257f-.029f*u;
                float en = (kurt ? .277f : .222f)*(1-.12f*u);
                if(!kuduz)
                    govdeEk.Pul(new Vector3(0,h,z),en,kurt ? .11f : .088f,1,dis);
                if(id == "mob:bandicoot") continue;
                for(int j=-1;j<=1;j+=2)
                {
                    float yuk = (alev ? .29f : kuduz ? .178f : .225f)*(1-.48f*u);
                    float aciklik = kuduz ? .073f : .092f;
                    float sapma = .017f*Mathf.Sin(i*3+j*2);
                    govdeEk.Diken(new Vector3(j*aciklik,h-(kuduz ? .062f : .029f),z+sapma),
                        new Vector3(j*(.095f+sapma),yuk+sapma,-.135f),kuduz ? .037f : .061f,dis,alev ? 2 : dis);
                }
            }
            govdeEk.Bagla(this, govde, blok, "Sırt");
            if(alev || golge || kemik)
            {
                var basEk = new Iscilik(bas,yon,birim);
                for(int j=-1;j<=1;j+=2)
                    basEk.Diken(new Vector3(.095f*j,.066f,.225f),new Vector3(.116f*j,.274f,-.14f),.064f,dis,kemik ? 4 : 1);
                basEk.Bagla(this,govde,blok,"Boynuz");
            }
        }

        sealed class Iscilik
        {
            readonly Transform kemik;
            readonly Matrix4x4 bag;
            readonly List<Vector3> v = new List<Vector3>();
            readonly List<Vector2> uv = new List<Vector2>();
            readonly List<int> t = new List<int>();
            public Iscilik(Transform hedef,Quaternion yon,float birim)
            {
                kemik = hedef;
                bag = hedef.worldToLocalMatrix * Matrix4x4.TRS(hedef.position, yon, Vector3.one * birim);
            }

            void Dort(Vector3 a,Vector3 b,Vector3 c,Vector3 d,int ton)
            {
                int k = v.Count;
                v.Add(bag.MultiplyPoint3x4(a)); v.Add(bag.MultiplyPoint3x4(b));
                v.Add(bag.MultiplyPoint3x4(c)); v.Add(bag.MultiplyPoint3x4(d));
                for(int i=0;i<4;i++) uv.Add(new Vector2((ton+.5f)/8f,.5f));
                t.Add(k); t.Add(k+1); t.Add(k+2);
                t.Add(k); t.Add(k+2); t.Add(k+3);
            }

            public void Diken(Vector3 dip,Vector3 yon,float r,int ton,int kok)
            {
                Vector3 Nokta(int j,float u,float yaricap)
                {
                    float aci = j*Mathf.PI*.25f;
                    return dip + new Vector3(yon.x*u,yon.y*u,yon.z*u*u)
                        + new Vector3(Mathf.Cos(aci),0,-Mathf.Sin(aci))*(r*yaricap);
                }
                void Kat(float a,float ra,float b,float rb,int boya)
                {
                    for(int j=0;j<8;j++)
                        Dort(Nokta(j,a,ra),Nokta(j+1,a,ra),Nokta(j+1,b,rb),Nokta(j,b,rb),boya);
                }
                Kat(-.25f,.86f,.23f,1,kok);
                Kat(.23f,1,.31f,.81f,kok);
                Kat(.31f,.81f,.68f,.49f,ton);
                Kat(.68f,.49f,1,.024f,ton);
            }

            public void Pul(Vector3 orta,float en,float boy,int renk,int kenar)
            {
                Vector3 P(int j,float u)
                {
                    float a = j*.203f;
                    return orta + new Vector3(Mathf.Sin(a)*en, .032f-.04f*u-en*(1-Mathf.Cos(a)), (u-.18f*Mathf.Cos(a*3))*boy);
                }
                for(int i=-7;i<7;i++)
                {
                    var kalinlik = new Vector3(0,.024f,0);
                    Dort(P(i,-1)-kalinlik,P(i,-1),P(i+1,-1),P(i+1,-1)-kalinlik,kenar);
                    Dort(P(i,-1),P(i,-.86f),P(i+1,-.86f),P(i+1,-1),kenar);
                    Dort(P(i,-.86f),P(i,0),P(i+1,0),P(i+1,-.86f),renk);
                    Dort(P(i,0),P(i,1),P(i+1,1),P(i+1,0),renk);
                }
            }

            public void Bagla(SuruGorunumu sahip,Renderer kaynak,MaterialPropertyBlock blok,string ad)
            {
                var ag = new Mesh { name = ad };
                sahip._ekler.Add(ag);
                ag.SetVertices(v); ag.SetUVs(0,uv); ag.SetTriangles(t,0); ag.RecalculateNormals();
                var parca = new GameObject(ad);
                parca.transform.SetParent(kemik,false);
                parca.AddComponent<MeshFilter>().sharedMesh = ag;
                var r = parca.AddComponent<MeshRenderer>();
                r.sharedMaterial = kaynak.sharedMaterial;
                r.SetPropertyBlock(blok);
            }
        }

        void OnDestroy()
        {
            foreach(var m in _ekler) Destroy(m);
            if (_post) Destroy(_post);
            if (_kor) Destroy(_kor);
        }
    }
}
