// Kamera: varsayılan 3/4 görünüm (iki sırayı da kadrajlar), yetenekte saldırana/hedefe yumuşak yaklaşma, sarsıntı.
// URP: HDR / MSAA / render ölçeği kademenin URP asset'inden gelir; son işlemler (bloom) yalnız Orta/Yuksek'te açılır
// (bloom ayarı kademenin URP asset'indeki Volume profilinde, bkz. Editor/ProjeStandartlari.cs).
using System.Collections;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace Korant.Sahne
{
    public sealed class KameraYonetici : MonoBehaviour
    {
        public Camera Kamera { get; private set; }

        // Varsayılan poz (kahramanlar solda -x, canavarlar sağda +x; kamera -z'den hafif yukarıdan bakar)
        public static readonly Vector3 VarsayilanKonum = new Vector3(-1.2f, 5.6f, -11.5f);
        public static readonly Vector3 VarsayilanBakis = new Vector3(0.3f, 0.9f, 0.6f);

        Vector3 konum, bakis;
        Coroutine hareket;
        float sarsintiGuc, sarsintiSure, sarsintiKalan;

        public static KameraYonetici Kur()
        {
            var cam = Camera.main;
            if (cam == null)
            {
                var go = new GameObject("Kamera");
                go.tag = "MainCamera";
                cam = go.AddComponent<Camera>();
                go.AddComponent<AudioListener>();
            }
            cam.clearFlags = CameraClearFlags.SolidColor;
            cam.backgroundColor = Arena.SisRengi;
            cam.nearClipPlane = 0.1f;
            cam.farClipPlane = 120f;
            cam.allowHDR = GraphicsSettings.currentRenderPipeline != null; // URP: asıl karar asset'te (HDR yalnız Yuksek); Built-in: kapalı (eskisi gibi)
            cam.allowMSAA = true; // MSAA örnek sayısı kademenin URP asset'inden
            if (cam.GetComponent<PhysicsRaycaster>() == null) cam.gameObject.AddComponent<PhysicsRaycaster>();
            var k = cam.GetComponent<KameraYonetici>();
            if (k == null) k = cam.gameObject.AddComponent<KameraYonetici>();
            k.Kamera = cam;
            k.SonIslemiAyarla(KaliteYonetici.Kademe);
            k.Sifirla();
            return k;
        }

        void OnEnable() { KaliteYonetici.Degisti += SonIslemiAyarla; }
        void OnDisable() { KaliteYonetici.Degisti -= SonIslemiAyarla; }

        /// <summary>URP kamera verisi: son işlem yalnız Orta/Yuksek'te. Built-in hatta (URP etkin değilse) dokunmaz.</summary>
        void SonIslemiAyarla(KaliteKademesi kademe)
        {
            if (Kamera == null || !(GraphicsSettings.currentRenderPipeline is UniversalRenderPipelineAsset)) return;
            var veri = Kamera.GetUniversalAdditionalCameraData();
            veri.renderPostProcessing = kademe != KaliteKademesi.Dusuk;
            veri.antialiasing = AntialiasingMode.None; // kenar yumuşatma: asset'teki MSAA (FXAA/SMAA ek maliyet)
            veri.renderShadows = true;
        }

        public void Sifirla()
        {
            if (hareket != null) StopCoroutine(hareket);
            hareket = null;
            konum = VarsayilanKonum;
            bakis = VarsayilanBakis;
            sarsintiKalan = 0f;
            Uygula(Vector3.zero);
        }

        void LateUpdate()
        {
            // En-boy oranına göre görüş açısı: 16:9'da 38°, daha kare ekranlarda biraz geniş.
            float en = Mathf.Max(0.5f, Kamera.aspect);
            Kamera.fieldOfView = Mathf.Clamp(38f * (16f / 9f) / en, 34f, 55f);

            Vector3 sars = Vector3.zero;
            if (sarsintiKalan > 0f)
            {
                sarsintiKalan -= Time.unscaledDeltaTime;
                float k = Mathf.Clamp01(sarsintiKalan / Mathf.Max(0.01f, sarsintiSure));
                float t = Time.unscaledTime * 45f;
                sars = new Vector3(Mathf.PerlinNoise(t, 0f) - 0.5f, Mathf.PerlinNoise(0f, t) - 0.5f, 0f) * (2f * sarsintiGuc * k);
            }
            Uygula(sars);
        }

        void Uygula(Vector3 sars)
        {
            transform.position = konum;
            transform.LookAt(bakis);
            transform.position += transform.right * sars.x + transform.up * sars.y;
        }

        /// <summary>Kamerayı yumuşakça yeni bir poza götürür (önceki hareketi iptal eder).</summary>
        public void Git(Vector3 yeniKonum, Vector3 yeniBakis, float sure)
        {
            if (hareket != null) StopCoroutine(hareket);
            hareket = StartCoroutine(GitCo(yeniKonum, yeniBakis, sure));
        }

        IEnumerator GitCo(Vector3 yk, Vector3 yb, float sure)
        {
            Vector3 k0 = konum, b0 = bakis;
            float t = 0f;
            while (t < sure)
            {
                t += Time.deltaTime;
                float e = Mathf.SmoothStep(0f, 1f, t / sure);
                konum = Vector3.Lerp(k0, yk, e);
                bakis = Vector3.Lerp(b0, yb, e);
                yield return null;
            }
            konum = yk;
            bakis = yb;
            hareket = null;
        }

        /// <summary>Bir noktaya yaklaş: varsayılan pozdan o noktaya doğru `oran` kadar yaklaşır.</summary>
        public void Odaklan(Vector3 nokta, float oran, float sure)
        {
            var hedefBakis = Vector3.Lerp(VarsayilanBakis, nokta, 0.75f);
            var hedefKonum = Vector3.Lerp(VarsayilanKonum, nokta + new Vector3(-0.6f, 2.2f, -5.2f), oran);
            Git(hedefKonum, hedefBakis, sure);
        }

        /// <summary>İki nokta arasını kadrajla (saldıran + hedef).</summary>
        public void IkiliOdak(Vector3 a, Vector3 b, float sure)
        {
            var orta = (a + b) * 0.5f;
            float uzaklik = Vector3.Distance(a, b);
            var hedefKonum = orta + new Vector3(-0.8f, 2.6f + uzaklik * 0.15f, -6.2f - uzaklik * 0.55f);
            Git(Vector3.Lerp(VarsayilanKonum, hedefKonum, 0.75f), Vector3.Lerp(VarsayilanBakis, orta, 0.8f), sure);
        }

        public void Varsayilan(float sure = 0.6f) => Git(VarsayilanKonum, VarsayilanBakis, sure);

        public void Salla(float guc, float sure)
        {
            if (guc < sarsintiGuc && sarsintiKalan > 0f) return;
            sarsintiGuc = guc;
            sarsintiSure = sure;
            sarsintiKalan = sure;
        }
    }
}
