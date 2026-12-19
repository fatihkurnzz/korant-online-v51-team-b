// Karşılaşma başlamadan önce zemini, ışıkları ve üç boyutlu çevreyi bir kez kurar.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using Ortam = Korant.Savas.GecitArazisi.Ortam;

namespace Korant.Savas
{
    public sealed class SavasArenasi : MonoBehaviour
    {
        [Tooltip("Gövde/halka malzemeleri buradan (derlemeye girsin diye varlık). Boşsa çalışma anında URP gölgelendiricisi bulunur.")]
        [SerializeField] private SavasAyarlari ayarlar;
        [SerializeField] private Color zeminRengi = new Color(0.42f, 0.39f, 0.36f);
        [SerializeField] private Color kayaRengi = new Color(0.22f, 0.2f, 0.19f);
        [SerializeField] private Color sisRengi = new Color(0.075f, 0.065f, 0.07f);
        [SerializeField] private bool isiklariKur = true;
        [SerializeField] private bool sis = true;
        [Tooltip("Mobil orta kademede gölge maliyeti için kaya sayısı.")]
        [Range(0, 24)] [SerializeField] private int kayaSayisi = 14;

        bool _kuruldu;
        MeshFilter alan;
        Mesh ag;
        Material yuzey;
        Texture2D doku;
        Ortam ortam;
        bool kizil,son;
        Light ana,cevresel;

        void Start() => Kur();

        public void Karsilasma(Korant.Motor.YerelSavas savas)
        {
            var kart=savas.SeferKarti;
            var tip=GecitArazisi.Sec(savas.Kip,savas.KulKurdu,kart?.BolgeNo ?? 0,kart?.BolgeBossu ?? false);
            var donanim=string.IsNullOrEmpty(savas.DonanimJson)?null:
                JsonUtility.FromJson<Korant.Motor.DonanimPlani>(savas.DonanimJson);
            Hazirla(tip,donanim?.halk=="ocak",kart?.BolgeBossu==true);
        }

        void Hazirla(Ortam tip,bool ocak,bool bolgeBossu)
        {
            bool yenile=ortam!=tip || kizil!=ocak || son!=bolgeBossu;
            ortam=tip;kizil=ocak;son=bolgeBossu;
            if (!_kuruldu) { Kur();return; }
            if (yenile) AlanKur();
            // Ek sahne yüklenirken RenderSettings etkin sahneye aittir.
            Atmosfer();
        }

        static Texture2D TasDokusu()
        {
            const int n=128;
            var t=new Texture2D(n,n,TextureFormat.RGBA32,true,true)
                { name="Geçit taşı", wrapMode=TextureWrapMode.Repeat, filterMode=FilterMode.Trilinear };
            var px=new Color32[n*n];
            var rnd=new System.Random(108);
            for (int i=0;i<px.Length;i++)
            {
                float x=(i%n)/(float)n, y=(i/n)/(float)n;
                float Gurultu(float k,float of)
                {
                    float u=x*k+of,v=y*k+of;
                    return Mathf.Lerp(
                        Mathf.Lerp(Mathf.PerlinNoise(u,v),Mathf.PerlinNoise(u-k,v),x),
                        Mathf.Lerp(Mathf.PerlinNoise(u,v-k),Mathf.PerlinNoise(u-k,v-k),x),y);
                }
                px[i]=new Color(Gurultu(5,12), Gurultu(13,22), Gurultu(31,53), (float)rnd.NextDouble());
            }
            t.SetPixels32(px);
            t.Apply(true,true);
            return t;
        }

        void AlanKur()
        {
            if (!alan)
            {
                var kok=new GameObject("Geçit");
                kok.transform.SetParent(transform,false);
                alan=kok.AddComponent<MeshFilter>();
                var shader=Resources.Load<Shader>("KorantArazi/Yuzey");
                if (!shader || !shader.isSupported)
                    throw new System.InvalidOperationException("Geçit yüzeyi yüklenemedi.");
                yuzey=new Material(shader){ name="Geçit yüzeyi" };
                doku=TasDokusu();
                yuzey.SetTexture("_Doku",doku);
                kok.AddComponent<MeshRenderer>().sharedMaterial=yuzey;
            }
            if(ag) Yok(ag);
            ag=new GecitArazisi(ortam,kizil,son).Kur(kayaSayisi);
            alan.sharedMesh=ag;
            bool orman=ortam==Ortam.Koru || ortam==Ortam.Sis || ortam==Ortam.Ova, ocak=ortam==Ortam.Ocak;
            yuzey.SetColor("_Toprak",orman ? new Color(.39f,.32f,.24f) :
                ocak ? new Color(.28f,.17f,.15f) : zeminRengi);
            yuzey.SetColor("_Ot",orman ? new Color(.22f,.30f,.15f) :
                ocak ? new Color(.21f,.15f,.14f) : new Color(.23f,.24f,.20f));
            yuzey.SetColor("_Tas",Color.Lerp(kayaRengi,ocak ? new Color(.52f,.34f,.29f) :
                new Color(.60f,.56f,.49f),.62f));
            yuzey.SetColor("_Pus",orman ? new Color(.15f,.26f,.28f) :
                ocak ? new Color(.29f,.115f,.07f) : new Color(.16f,.22f,.31f));
            switch (ortam)
            {
                case Ortam.Akin: case Ortam.Av:
                    yuzey.SetColor("_Toprak",new Color(.36f,.29f,.24f));
                    yuzey.SetColor("_Ot",new Color(.145f,.30f,.195f));
                    yuzey.SetColor("_Pus",new Color(.27f,.36f,.39f));
                    break;
                case Ortam.Ova:
                    yuzey.SetColor("_Ot", new Color(.33f,.37f,.145f));
                    yuzey.SetColor("_Pus", new Color(.31f,.40f,.45f));
                    break;
                case Ortam.Guz:
                    yuzey.SetColor("_Ot", new Color(.50f,.19f,.075f));
                    yuzey.SetColor("_Pus", new Color(.46f,.25f,.16f));
                    break;
                case Ortam.Kuyu: case Ortam.Sis: case Ortam.Derinlik:
                    yuzey.SetColor("_Tas", new Color(.24f,.30f,.34f));
                    yuzey.SetColor("_Pus", new Color(.30f,.42f,.47f));
                    break;
                case Ortam.Baskin:
                    yuzey.SetColor("_Tas",new Color(.31f,.235f,.22f));
                    yuzey.SetColor("_Toprak",new Color(.23f,.14f,.09f));
                    yuzey.SetColor("_Pus",new Color(.38f,.11f,.05f));
                    break;
                case Ortam.Meydan: case Ortam.Sancak: case Ortam.Hisar: case Ortam.Kule:
                case Ortam.Anit: case Ortam.Destan: case Ortam.Yemin:
                    yuzey.SetColor("_Tas",kizil?new Color(.433f,.278f,.22f):new Color(.40f,.45f,.51f));
                    yuzey.SetColor("_Ot",kizil?new Color(.24f,.15f,.12f):new Color(.19f,.28f,.30f));
                    break;
                case Ortam.Muhur: case Ortam.Nobet: case Ortam.Mabet:
                    yuzey.SetColor("_Tas",new Color(.31f,.34f,.46f));
                    break;
            }
        }

        // Bütün birlikler için tek çizim. Ana ışığın uzun gölgesine, zemine
        // yakın noktaların çevre ışığını kesmesini ekler. Halka ayrı kalır.
        Mesh izAgi;
        Material izMalzemesi;
        SavasYonetmeni yonetmen;
        readonly List<Vector3> izKonum = new(128);
        readonly List<Vector3> izUv = new(128);
        readonly List<int> izUc = new(192);

        void TemasKur()
        {
            yonetmen = FindFirstObjectByType<SavasYonetmeni>();
            if (!yonetmen) return;
            var shader = Resources.Load<Shader>("KorantArazi/Temas");
            if (!shader || !shader.isSupported) return;
            var o = new GameObject("ZeminTemasi");
            o.transform.SetParent(transform,false);
            izAgi = new Mesh { name="Birim temasları" };
            izAgi.MarkDynamic();
            izMalzemesi = new Material(shader);
            o.AddComponent<MeshFilter>().sharedMesh = izAgi;
            var r = o.AddComponent<MeshRenderer>();
            r.sharedMaterial = izMalzemesi;
            r.shadowCastingMode = ShadowCastingMode.Off;
            r.receiveShadows = false;
            r.lightProbeUsage = LightProbeUsage.Off;
            r.reflectionProbeUsage = ReflectionProbeUsage.Off;
        }

        void Iz(Vector3 yer, Vector3 ileri, float en, float boy, float koyuluk)
        {
            if (koyuluk <= .001f) return;
            int i = izKonum.Count;
            yer.y = .009f;
            var yan = new Vector3(ileri.z,0,-ileri.x)*en;
            var on = ileri*boy;
            izKonum.Add(yer-yan-on); izKonum.Add(yer-yan+on);
            izKonum.Add(yer+yan+on); izKonum.Add(yer+yan-on);
            izUv.Add(new Vector3(-1,-1,koyuluk)); izUv.Add(new Vector3(-1,1,koyuluk));
            izUv.Add(new Vector3(1,1,koyuluk)); izUv.Add(new Vector3(1,-1,koyuluk));
            izUc.Add(i); izUc.Add(i+1); izUc.Add(i+2);
            izUc.Add(i); izUc.Add(i+2); izUc.Add(i+3);
        }

        void AyakIzi(Transform ayak, Vector3 ileri, float olcek)
        {
            if (!ayak) return;
            Vector3 p = transform.InverseTransformPoint(ayak.position);
            float temas = 1f-Mathf.InverseLerp(.12f,.31f,p.y/olcek);
            Iz(p+ileri*(.066f*olcek),ileri,.17f*olcek,.292f*olcek,.65f*temas);
        }

        void LateUpdate()
        {
            if (!izAgi) return;
            izAgi.Clear();
            if (!yonetmen || !yonetmen.isActiveAndEnabled) return;
            izKonum.Clear(); izUv.Clear(); izUc.Clear();
            var birimler = yonetmen.Birimler;
            for (int i=0; i<birimler.Count; i++)
            {
                var b = birimler[i];
                if (!b || !b.isActiveAndEnabled) continue;
                Vector3 p = transform.InverseTransformPoint(b.transform.position);
                Vector3 ileri = transform.InverseTransformDirection(b.transform.forward);
                ileri.y = 0;
                ileri.Normalize();
                float olcek = Mathf.Clamp(b.Boy/1.8f,.48f,1.8f);
                bool ayakta = b.SolAyak && b.SagAyak;
                float temas = 1f-Mathf.InverseLerp(.04f,.68f,p.y/olcek);
                Iz(p,ileri,.77f*olcek,(ayakta ? .57f : 1.45f)*olcek,(ayakta ? .36f : .55f)*temas);
                AyakIzi(b.SolAyak,ileri,olcek);
                AyakIzi(b.SagAyak,ileri,olcek);
            }
            if (izKonum.Count==0) return;
            izAgi.SetVertices(izKonum);
            izAgi.SetUVs(0,izUv);
            izAgi.SetTriangles(izUc,0);
        }

        void OnDestroy()
        {
            Yok(ag);
            Yok(yuzey);
            Yok(doku);
            Yok(izAgi);
            Yok(izMalzemesi);
        }

        public void Kur()
        {
            if (_kuruldu) return;
            _kuruldu=true;
            TemasKur();
            AlanKur();
            if (isiklariKur)
            {
                var anahtar = new GameObject("AnahtarIsik").AddComponent<Light>();
                anahtar.transform.SetParent(transform, false);
                anahtar.type = LightType.Directional;
                anahtar.color = new Color(1f, 0.85f, 0.68f);
                anahtar.intensity = 1.33f;
                anahtar.shadows = LightShadows.Soft;
                anahtar.shadowStrength = .86f;
                anahtar.shadowBias = .15f;
                anahtar.shadowNormalBias = .25f;
                anahtar.transform.rotation = Quaternion.Euler(41f, 147f, 0f);
                ana=anahtar;
                RenderSettings.sun = anahtar;

                var kenar = new GameObject("KenarIsik").AddComponent<Light>();
                kenar.transform.SetParent(transform, false);
                cevresel=kenar;
                kenar.type = LightType.Directional;
                kenar.color = new Color(0.66f, 0.78f, 1f);
                kenar.intensity = 1.06f;
                kenar.shadows = LightShadows.None;
                kenar.transform.rotation = Quaternion.Euler(22f, 53f, 0f);
            }

            Atmosfer();
        }

        void Atmosfer()
        {
            bool buz=ortam is Ortam.Kuyu or Ortam.Sis or Ortam.Mabet or Ortam.Nobet or Ortam.Muhur or Ortam.Derinlik;
            bool ates=ortam is Ortam.Ocak or Ortam.Baskin or Ortam.Guz;
            if(ana)
            {
                RenderSettings.sun=ana;
                ana.color=buz?new Color(.78f,.90f,1):ates?new Color(1,.71f,.52f):new Color(1,.85f,.68f);
            }
            if(cevresel)cevresel.color=buz?new Color(.56f,.84f,1):ates?new Color(.94f,.65f,.56f):new Color(.66f,.78f,1);
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0.43f, 0.47f, 0.54f);
            RenderSettings.ambientEquatorColor = new Color(0.37f, 0.345f, 0.33f);
            RenderSettings.ambientGroundColor = new Color(0.08f, 0.06f, 0.05f);
            RenderSettings.fog = sis;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            // Ön sıradaki koyu zırhın üzerindeki sis perdesini incelt.
            RenderSettings.fogDensity = ortam==Ortam.Sis ? .029f : .009f;
            RenderSettings.fogColor = buz?new Color(.135f,.207f,.26f):ates?new Color(.27f,.103f,.052f):ortam==Ortam.Koru ? new Color(.12f,.22f,.25f) : sisRengi;
        }

        static void Yok(Object o)
        {
            if (o == null) return;
            if (Application.isPlaying) Destroy(o); else DestroyImmediate(o);
        }
    }
}
