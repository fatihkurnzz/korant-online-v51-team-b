// Çalışma anında malzeme / doku / ağ üretimi (sahnede elle hazırlanmış varlık yok).
// Kullanılan yerleşik shader'lar Editor/KesitKurulum.cs tarafından "Always Included Shaders"a eklenir.
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Sahne
{
    public static class Malzemeler
    {
        static readonly Dictionary<string, Shader> onbellek = new Dictionary<string, Shader>();

        public static Shader Bul(params string[] adlar)
        {
            foreach (var ad in adlar)
            {
                Shader s;
                if (onbellek.TryGetValue(ad, out s) && s != null) return s;
                s = Shader.Find(ad);
                if (s != null) { onbellek[ad] = s; return s; }
            }
            KesitVeri.Uyari("Shader bulunamadı: " + string.Join(", ", adlar));
            return Shader.Find("Hidden/InternalErrorShader");
        }

        public static Material Opak(Color renk, Texture tex = null, float parlaklik = 0.15f)
        {
            var m = new Material(Bul("Standard", "Legacy Shaders/Diffuse", "Sprites/Default"));
            m.color = renk;
            if (tex != null) m.mainTexture = tex;
            if (m.HasProperty("_Glossiness")) m.SetFloat("_Glossiness", parlaklik);
            if (m.HasProperty("_Metallic")) m.SetFloat("_Metallic", 0f);
            return m;
        }

        /// <summary>Saydam, ışıksız, köşe rengi destekli (halka, kalkan baloncuğu, şimşek çizgisi).</summary>
        public static Material Saydam(Color renk)
        {
            var m = new Material(Bul("Sprites/Default", "Legacy Shaders/Particles/Alpha Blended"));
            m.color = renk;
            m.renderQueue = 3000;
            return m;
        }

        /// <summary>Geçici nesnenin kendi malzemesini nesneyle birlikte yok et (sızıntı olmasın).</summary>
        public static Material Bagla(GameObject sahip, Material m)
        {
            var t = sahip.GetComponent<MalzemeTemizleyici>();
            if (t == null) t = sahip.AddComponent<MalzemeTemizleyici>();
            t.Malzemeler.Add(m);
            return m;
        }

        static Material parcacikEkle, parcacikKarisim, parcacikKivilcim;

        /// <summary>Toplamalı (additive) parçacık malzemesi: ateş, ışık, kıvılcım.</summary>
        public static Material ParcacikEkle
        {
            get
            {
                if (parcacikEkle == null)
                {
                    parcacikEkle = new Material(Bul("Legacy Shaders/Particles/Additive", "Particles/Additive", "Sprites/Default"));
                    parcacikEkle.mainTexture = YumusakDaire;
                    if (parcacikEkle.HasProperty("_TintColor")) parcacikEkle.SetColor("_TintColor", new Color(0.5f, 0.5f, 0.5f, 0.5f));
                }
                return parcacikEkle;
            }
        }

        /// <summary>Alfa karışımlı parçacık malzemesi: duman, toz.</summary>
        public static Material ParcacikKarisim
        {
            get
            {
                if (parcacikKarisim == null)
                {
                    parcacikKarisim = new Material(Bul("Legacy Shaders/Particles/Alpha Blended", "Particles/Alpha Blended", "Sprites/Default"));
                    parcacikKarisim.mainTexture = YumusakDaire;
                    if (parcacikKarisim.HasProperty("_TintColor")) parcacikKarisim.SetColor("_TintColor", new Color(0.5f, 0.5f, 0.5f, 0.5f));
                }
                return parcacikKarisim;
            }
        }

        /// <summary>Keskin uçlu (kıvılcım/kırık buz) toplamalı malzeme.</summary>
        public static Material ParcacikKivilcim
        {
            get
            {
                if (parcacikKivilcim == null)
                {
                    parcacikKivilcim = new Material(Bul("Legacy Shaders/Particles/Additive", "Particles/Additive", "Sprites/Default"));
                    parcacikKivilcim.mainTexture = KeskinDaire;
                    if (parcacikKivilcim.HasProperty("_TintColor")) parcacikKivilcim.SetColor("_TintColor", new Color(0.5f, 0.5f, 0.5f, 0.5f));
                }
                return parcacikKivilcim;
            }
        }

        static Texture2D yumusakDaire, keskinDaire, tasDokusu;

        public static Texture2D YumusakDaire
        {
            get
            {
                if (yumusakDaire == null) yumusakDaire = DaireDokusu(64, 2.2f);
                return yumusakDaire;
            }
        }

        public static Texture2D KeskinDaire
        {
            get
            {
                if (keskinDaire == null) keskinDaire = DaireDokusu(32, 0.6f);
                return keskinDaire;
            }
        }

        static Texture2D DaireDokusu(int n, float us)
        {
            var t = new Texture2D(n, n, TextureFormat.RGBA32, false);
            t.wrapMode = TextureWrapMode.Clamp;
            var px = new Color32[n * n];
            float r = (n - 1) * 0.5f;
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    float d = Mathf.Sqrt((x - r) * (x - r) + (y - r) * (y - r)) / r;
                    float a = Mathf.Clamp01(1f - d);
                    a = Mathf.Pow(a, us);
                    px[y * n + x] = new Color32(255, 255, 255, (byte)(a * 255));
                }
            t.SetPixels32(px);
            t.Apply(false, true);
            return t;
        }

        /// <summary>Koyu taş zemin: Perlin gürültü + kaba döşeme çatlakları.</summary>
        public static Texture2D TasDokusu
        {
            get
            {
                if (tasDokusu != null) return tasDokusu;
                const int n = 256;
                var t = new Texture2D(n, n, TextureFormat.RGBA32, true);
                t.wrapMode = TextureWrapMode.Repeat;
                t.filterMode = FilterMode.Trilinear;
                var px = new Color32[n * n];
                const int doseme = 64; // döşeme taşı boyu (piksel)
                for (int y = 0; y < n; y++)
                    for (int x = 0; x < n; x++)
                    {
                        float u = x / (float)n, v = y / (float)n;
                        // döşemeye göre ötelenmiş sıra (tuğla deseni)
                        int sira = y / doseme;
                        int xo = (x + (sira % 2) * doseme / 2) % n;
                        int dx = xo % doseme, dy = y % doseme;
                        int kenar = Mathf.Min(Mathf.Min(dx, doseme - 1 - dx), Mathf.Min(dy, doseme - 1 - dy));
                        float g1 = Mathf.PerlinNoise(u * 8f, v * 8f);
                        float g2 = Mathf.PerlinNoise(u * 32f + 13f, v * 32f + 7f);
                        float tasTonu = Mathf.PerlinNoise((xo / doseme) * 3.7f + 0.5f, sira * 2.9f + 0.5f); // taş başına ton
                        float c = 0.20f + 0.10f * g1 + 0.06f * g2 + 0.07f * tasTonu;
                        if (kenar < 2) c *= 0.45f; else if (kenar < 4) c *= 0.75f;
                        px[y * n + x] = new Color(c * 1.05f, c * 0.98f, c * 0.92f, 1f);
                    }
                t.SetPixels32(px);
                t.Apply(true, false);
                tasDokusu = t;
                return t;
            }
        }

        static Mesh halkaMesh;

        /// <summary>Yere yatık halka (XZ düzlemi), iç yarıçap 0.78, dış 1.</summary>
        public static Mesh HalkaMesh
        {
            get
            {
                if (halkaMesh != null) return halkaMesh;
                const int bolum = 48;
                const float ic = 0.78f, dis = 1f;
                var v = new Vector3[(bolum + 1) * 2];
                var uv = new Vector2[v.Length];
                var tri = new int[bolum * 6];
                for (int i = 0; i <= bolum; i++)
                {
                    float a = i / (float)bolum * Mathf.PI * 2f;
                    float c = Mathf.Cos(a), s = Mathf.Sin(a);
                    v[i * 2] = new Vector3(c * ic, 0, s * ic);
                    v[i * 2 + 1] = new Vector3(c * dis, 0, s * dis);
                    uv[i * 2] = new Vector2(i / (float)bolum, 0);
                    uv[i * 2 + 1] = new Vector2(i / (float)bolum, 1);
                    if (i < bolum)
                    {
                        int k = i * 6, b = i * 2;
                        // yukarı bakan yüz (saat yönü, Unity sol el)
                        tri[k] = b; tri[k + 1] = b + 2; tri[k + 2] = b + 1;
                        tri[k + 3] = b + 1; tri[k + 4] = b + 2; tri[k + 5] = b + 3;
                    }
                }
                halkaMesh = new Mesh { name = "Halka" };
                halkaMesh.vertices = v;
                halkaMesh.uv = uv;
                halkaMesh.triangles = tri;
                halkaMesh.RecalculateNormals();
                halkaMesh.RecalculateBounds();
                return halkaMesh;
            }
        }

        public static GameObject HalkaOlustur(Transform ebeveyn, Color renk, float yaricap, string ad)
        {
            var go = new GameObject(ad);
            go.transform.SetParent(ebeveyn, false);
            go.transform.localPosition = new Vector3(0, 0.04f, 0);
            go.transform.localScale = Vector3.one * yaricap;
            go.AddComponent<MeshFilter>().sharedMesh = HalkaMesh;
            var mr = go.AddComponent<MeshRenderer>();
            mr.sharedMaterial = Bagla(go, Saydam(renk));
            mr.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            mr.receiveShadows = false;
            return go;
        }
    }

    public sealed class MalzemeTemizleyici : MonoBehaviour
    {
        public readonly List<Material> Malzemeler = new List<Material>();

        void OnDestroy()
        {
            foreach (var m in Malzemeler) if (m != null) Destroy(m);
        }
    }
}
