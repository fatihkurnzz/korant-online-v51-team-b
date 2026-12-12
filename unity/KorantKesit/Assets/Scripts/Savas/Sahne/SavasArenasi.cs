// URP savaş alanı (Sahne/Arena'dan uyarlandı; eski prototipe dokunulmaz): zemin, arena izi, kayalar/sütunlar, ışıklar, ortam ve sis.
// Editörde "Korant/Savaş sahnesini kur" bunu sahneye koyar; Awake'te bir kez kurar (savaşta üretim yok).
using UnityEngine;
using UnityEngine.Rendering;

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

        void Awake() => Kur();

        public void Kur()
        {
            if (_kuruldu) return;
            _kuruldu = true;
            var sablon = SavasMalzemeleri.GovdeSablonu(ayarlar);

            var zemin = GameObject.CreatePrimitive(PrimitiveType.Plane);
            zemin.name = "Zemin";
            Yok(zemin.GetComponent<Collider>());
            zemin.transform.SetParent(transform, false);
            zemin.transform.localScale = new Vector3(6f, 1f, 6f);
            zemin.GetComponent<Renderer>().sharedMaterial = SavasMalzemeleri.Boyali(sablon, zeminRengi, null);

            var iz = new GameObject("ArenaIzi");
            iz.transform.SetParent(transform, false);
            iz.transform.localPosition = new Vector3(0f, 0.02f, 0f);
            iz.transform.localScale = new Vector3(7.5f, 1f, 5.5f);
            iz.AddComponent<MeshFilter>().sharedMesh = HalkaAgi.Al();
            var izr = iz.AddComponent<MeshRenderer>();
            izr.sharedMaterial = SavasMalzemeleri.HalkaSablonu(ayarlar);
            var blok = new MaterialPropertyBlock();
            SavasMalzemeleri.BlokRengi(blok, new Color(0.55f, 0.35f, 0.12f, 0.25f));
            izr.SetPropertyBlock(blok);
            izr.shadowCastingMode = ShadowCastingMode.Off;

            var kayaMat = SavasMalzemeleri.Boyali(sablon, kayaRengi, null);
            var rnd = new System.Random(7);
            for (int i = 0; i < kayaSayisi; i++)
            {
                float aci = (float)(i / (double)kayaSayisi * Mathf.PI * 2 + rnd.NextDouble() * 0.2);
                float r = 13f + (float)rnd.NextDouble() * 6f;
                var p = new Vector3(Mathf.Cos(aci) * r, 0, Mathf.Sin(aci) * r * 0.8f + 3f);
                if (p.z < -6f) continue; // kameranın önünü kapatma
                var k = GameObject.CreatePrimitive(PrimitiveType.Cube);
                k.name = "Kaya";
                Yok(k.GetComponent<Collider>());
                k.transform.SetParent(transform, false);
                float s = 0.8f + (float)rnd.NextDouble() * 2.2f;
                k.transform.localPosition = p + Vector3.up * s * 0.3f;
                k.transform.localScale = new Vector3(s * 1.3f, s, s * 1.1f);
                k.transform.localRotation = Quaternion.Euler((float)rnd.NextDouble() * 25f, (float)rnd.NextDouble() * 360f, (float)rnd.NextDouble() * 20f);
                k.GetComponent<Renderer>().sharedMaterial = kayaMat;
            }
            float[] sx = { -10f, -4f, 4f, 10f };
            for (int i = 0; i < sx.Length; i++)
            {
                var s = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
                s.name = "Sutun";
                Yok(s.GetComponent<Collider>());
                s.transform.SetParent(transform, false);
                float boy = i % 2 == 0 ? 3.2f : 2.1f;
                s.transform.localPosition = new Vector3(sx[i], boy, 9.5f + i % 2 * 1.5f);
                s.transform.localScale = new Vector3(1.1f, boy, 1.1f);
                s.GetComponent<Renderer>().sharedMaterial = kayaMat;
            }

            if (isiklariKur)
            {
                var anahtar = new GameObject("AnahtarIsik").AddComponent<Light>();
                anahtar.transform.SetParent(transform, false);
                anahtar.type = LightType.Directional;
                anahtar.color = new Color(1f, 0.85f, 0.68f);
                anahtar.intensity = 1.2f;
                anahtar.shadows = LightShadows.Soft;
                anahtar.shadowStrength = 0.7f;
                anahtar.transform.rotation = Quaternion.Euler(48f, -35f, 0f);
                RenderSettings.sun = anahtar;

                var kenar = new GameObject("KenarIsik").AddComponent<Light>();
                kenar.transform.SetParent(transform, false);
                kenar.type = LightType.Directional;
                kenar.color = new Color(0.45f, 0.6f, 1f);
                kenar.intensity = 0.6f;
                kenar.shadows = LightShadows.None;
                kenar.transform.rotation = Quaternion.Euler(25f, 160f, 0f);
            }

            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0.34f, 0.36f, 0.46f);
            RenderSettings.ambientEquatorColor = new Color(0.24f, 0.2f, 0.18f);
            RenderSettings.ambientGroundColor = new Color(0.08f, 0.06f, 0.05f);
            RenderSettings.fog = sis;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogDensity = 0.03f;
            RenderSettings.fogColor = sisRengi;
        }

        static void Yok(Object o)
        {
            if (o == null) return;
            if (Application.isPlaying) Destroy(o); else DestroyImmediate(o);
        }
    }
}
