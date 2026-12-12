// Savaş alanı: zemin, sis, ışıklar, ortam ışığı, birkaç kaya/sütun ve titreyen meşaleler.
using UnityEngine;
using UnityEngine.Rendering;

namespace Korant.Sahne
{
    public sealed class Arena : MonoBehaviour
    {
        public static readonly Color SisRengi = new Color(0.075f, 0.065f, 0.07f);

        Light[] mesaleler;
        float[] mesaleTaban;

        public static Arena Kur(Transform ebeveyn)
        {
            var go = new GameObject("Arena");
            go.transform.SetParent(ebeveyn, false);
            var a = go.AddComponent<Arena>();
            a.Olustur();
            return a;
        }

        void Olustur()
        {
            // Zemin
            var zemin = GameObject.CreatePrimitive(PrimitiveType.Plane);
            zemin.name = "Zemin";
            zemin.transform.SetParent(transform, false);
            zemin.transform.localScale = new Vector3(8f, 1f, 8f); // 80 x 80 m
            Destroy(zemin.GetComponent<Collider>());
            var zm = Malzemeler.Opak(new Color(0.85f, 0.8f, 0.78f), Malzemeler.TasDokusu, 0.12f);
            Malzemeler.DokuOlcegi(zm, new Vector2(20f, 20f));
            zemin.GetComponent<Renderer>().sharedMaterial = zm;

            // Ortadaki koyu çember (arena izi)
            var iz = Malzemeler.HalkaOlustur(transform, new Color(0.55f, 0.35f, 0.12f, 0.25f), 7.5f, "ArenaIzi");
            iz.transform.localPosition = new Vector3(0, 0.02f, 0.4f);

            // Kayalar ve sütunlar (derinlik hissi)
            var kayaMat = Malzemeler.Opak(new Color(0.22f, 0.2f, 0.19f), Malzemeler.TasDokusu, 0.05f);
            var rnd = new System.Random(7);
            for (int i = 0; i < 18; i++)
            {
                float aci = (float)(i / 18.0 * Mathf.PI * 2 + rnd.NextDouble() * 0.2);
                float r = 13f + (float)rnd.NextDouble() * 6f;
                var p = new Vector3(Mathf.Cos(aci) * r, 0, Mathf.Sin(aci) * r * 0.8f + 3f);
                if (p.z < -6f) continue; // kameranın önünü kapatma
                var k = GameObject.CreatePrimitive(PrimitiveType.Cube);
                k.name = "Kaya";
                Destroy(k.GetComponent<Collider>());
                k.transform.SetParent(transform, false);
                float s = 0.8f + (float)rnd.NextDouble() * 2.2f;
                k.transform.localPosition = p + Vector3.up * s * 0.3f;
                k.transform.localScale = new Vector3(s * 1.3f, s, s * 1.1f);
                k.transform.localRotation = Quaternion.Euler((float)rnd.NextDouble() * 25f, (float)rnd.NextDouble() * 360f, (float)rnd.NextDouble() * 20f);
                k.GetComponent<Renderer>().sharedMaterial = kayaMat;
            }
            var sutunMat = Malzemeler.Opak(new Color(0.3f, 0.27f, 0.25f), Malzemeler.TasDokusu, 0.08f);
            float[] sx = { -10f, -4f, 4f, 10f };
            for (int i = 0; i < sx.Length; i++)
            {
                var s = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
                s.name = "Sutun";
                Destroy(s.GetComponent<Collider>());
                s.transform.SetParent(transform, false);
                float boy = (i % 2 == 0) ? 3.2f : 2.1f; // bazıları yıkık
                s.transform.localPosition = new Vector3(sx[i], boy, 9.5f + (i % 2) * 1.5f);
                s.transform.localScale = new Vector3(1.1f, boy, 1.1f);
                s.GetComponent<Renderer>().sharedMaterial = sutunMat;
            }

            // Işıklar
            var anahtar = new GameObject("AnahtarIsik").AddComponent<Light>();
            anahtar.transform.SetParent(transform, false);
            anahtar.type = LightType.Directional;
            anahtar.color = new Color(1f, 0.82f, 0.62f);
            anahtar.intensity = 1.15f;
            anahtar.shadows = LightShadows.Soft;
            anahtar.shadowStrength = 0.75f;
            anahtar.transform.rotation = Quaternion.Euler(48f, -35f, 0f);

            var kenar = new GameObject("KenarIsik").AddComponent<Light>();
            kenar.transform.SetParent(transform, false);
            kenar.type = LightType.Directional;
            kenar.color = new Color(0.45f, 0.6f, 1f);
            kenar.intensity = 0.65f;
            kenar.shadows = LightShadows.None;
            kenar.transform.rotation = Quaternion.Euler(25f, 160f, 0f); // arkadan, kameraya doğru

            // Meşaleler (sütun önlerinde titreyen sıcak nokta ışıklar)
            mesaleler = new Light[2];
            mesaleTaban = new float[2];
            Vector3[] mp = { new Vector3(-7f, 2.2f, 6.5f), new Vector3(7f, 2.2f, 6.5f) };
            for (int i = 0; i < 2; i++)
            {
                var l = new GameObject("Mesale" + i).AddComponent<Light>();
                l.transform.SetParent(transform, false);
                l.transform.localPosition = mp[i];
                l.type = LightType.Point;
                l.color = new Color(1f, 0.55f, 0.2f);
                l.range = 11f;
                l.intensity = 1.6f;
                l.shadows = LightShadows.None;
                mesaleler[i] = l;
                mesaleTaban[i] = l.intensity;
                Efektler.SurekliAlev(l.transform);
            }

            // Ortam + sis
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0.30f, 0.32f, 0.42f);
            RenderSettings.ambientEquatorColor = new Color(0.22f, 0.18f, 0.16f);
            RenderSettings.ambientGroundColor = new Color(0.08f, 0.06f, 0.05f);
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogDensity = 0.035f;
            RenderSettings.fogColor = SisRengi;
            RenderSettings.skybox = null;
            RenderSettings.sun = anahtar;
        }

        void Update()
        {
            if (mesaleler == null) return;
            float t = Time.unscaledTime;
            for (int i = 0; i < mesaleler.Length; i++)
                if (mesaleler[i] != null)
                    mesaleler[i].intensity = mesaleTaban[i] * (0.8f + 0.25f * Mathf.PerlinNoise(t * 6f + i * 10f, i));
        }
    }
}
