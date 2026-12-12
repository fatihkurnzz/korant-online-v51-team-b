// Model yokken yer tutucu ilkel gövdeler (yaratık türüne göre okunur siluet). Parçalar ilkel ağlardan (küp/küre/kapsül/silindir)
// birleştirilip türe göre BİR kez önbelleğe alınır: her örnek 2 renderer (gövde + vurgu rengi) çizer, aynı türdeki örnekler ağı paylaşır.
// İnsansı yer tutucuda kollar ayrı dönen parçalardır (YerTutucuAnimasyon kol kaldırır). Boyut, ModelKurucu'da tanımın
// yüksekliğine ölçeklenir; burada yaklaşık metre cinsindendir; +Z ileri.
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    public static class IlkelYaratikKurucu
    {
        struct Parca
        {
            public PrimitiveType Tip;
            public Vector3 Konum, Olcek, Aci;
            public bool Vurgu;

            public Parca(PrimitiveType tip, Vector3 konum, Vector3 olcek, Vector3 aci, bool vurgu)
            {
                Tip = tip;
                Konum = konum;
                Olcek = olcek;
                Aci = aci;
                Vurgu = vurgu;
            }
        }

        public struct Sonuc
        {
            public Transform SagKol, SolKol;
            public float Boy;
        }

        static readonly Dictionary<PrimitiveType, Mesh> _ilkelAglar = new Dictionary<PrimitiveType, Mesh>();
        static readonly Dictionary<int, Mesh[]> _turAglari = new Dictionary<int, Mesh[]>();
        static Mesh _kolAgi;

        const PrimitiveType K = PrimitiveType.Cube, S = PrimitiveType.Sphere, C = PrimitiveType.Capsule, Y = PrimitiveType.Cylinder;

        static Parca P(PrimitiveType t, float x, float y, float z, float sx, float sy, float sz, float ax = 0, float ay = 0, float az = 0, bool v = false) =>
            new Parca(t, new Vector3(x, y, z), new Vector3(sx, sy, sz), new Vector3(ax, ay, az), v);

        /// <summary>Gövdeyi `ebeveyn` altına kurar (yalnız yüklemede). govde/vurgu: boyalı malzemeler.</summary>
        public static Sonuc Kur(YerTutucuSekli sekil, Transform ebeveyn, Material govde, Material vurgu)
        {
            var aglar = TurAglari(sekil);
            Renderer("Govde", ebeveyn, aglar[0], govde);
            Renderer("Vurgu", ebeveyn, aglar[1], vurgu);
            var s = new Sonuc { Boy = Boy(sekil) };
            if (sekil == YerTutucuSekli.Insansi)
            {
                s.SagKol = Kol("SagKol", ebeveyn, new Vector3(0.29f, 1.42f, 0f), govde);
                s.SolKol = Kol("SolKol", ebeveyn, new Vector3(-0.29f, 1.42f, 0f), govde);
            }
            return s;
        }

        public static float Boy(YerTutucuSekli s)
        {
            switch (s)
            {
                case YerTutucuSekli.Insansi: return 1.8f;
                case YerTutucuSekli.Solucan: return 1.05f;
                case YerTutucuSekli.Orumcek: return 0.95f;
                case YerTutucuSekli.Akrep: return 1.15f;
                case YerTutucuSekli.Sentor: return 2.0f;
                case YerTutucuSekli.Kus: return 1.45f;
                case YerTutucuSekli.Bocek: return 0.95f;
                case YerTutucuSekli.Yilan: return 1.35f;
                case YerTutucuSekli.Ejder: return 2.6f;
                case YerTutucuSekli.Anit: return 3.0f;
                default: return 1.3f;
            }
        }

        static void Renderer(string ad, Transform ebeveyn, Mesh ag, Material m)
        {
            if (ag == null || ag.vertexCount == 0) return;
            var go = new GameObject(ad);
            go.transform.SetParent(ebeveyn, false);
            go.AddComponent<MeshFilter>().sharedMesh = ag;
            var r = go.AddComponent<MeshRenderer>();
            r.sharedMaterial = m;
            r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.On;
            r.receiveShadows = true;
        }

        static Transform Kol(string ad, Transform ebeveyn, Vector3 omuz, Material m)
        {
            var pivot = new GameObject(ad).transform;
            pivot.SetParent(ebeveyn, false);
            pivot.localPosition = omuz;
            if (_kolAgi == null)
            {
                var ci = new CombineInstance { mesh = IlkelAg(C), transform = Matrix4x4.TRS(new Vector3(0f, -0.32f, 0f), Quaternion.identity, new Vector3(0.14f, 0.32f, 0.14f)) };
                _kolAgi = new Mesh { name = "IlkelKol" };
                _kolAgi.CombineMeshes(new[] { ci }, true, true);
            }
            var kol = new GameObject("Kol");
            kol.transform.SetParent(pivot, false);
            kol.AddComponent<MeshFilter>().sharedMesh = _kolAgi;
            kol.AddComponent<MeshRenderer>().sharedMaterial = m;
            var el = new GameObject("El").transform; // bağlantı noktası adı eşleşmesi için (RightHand/LeftHand soneki değil, ModelKurucu kolu kullanır)
            el.SetParent(pivot, false);
            el.localPosition = new Vector3(0f, -0.66f, 0f);
            return pivot;
        }

        static Mesh IlkelAg(PrimitiveType t)
        {
            if (_ilkelAglar.TryGetValue(t, out var m) && m != null) return m;
            var go = GameObject.CreatePrimitive(t);
            m = go.GetComponent<MeshFilter>().sharedMesh;
            if (Application.isPlaying) Object.Destroy(go); else Object.DestroyImmediate(go);
            _ilkelAglar[t] = m;
            return m;
        }

        static Mesh[] TurAglari(YerTutucuSekli sekil)
        {
            if (_turAglari.TryGetValue((int)sekil, out var a) && a[0] != null) return a;
            var parcalar = Parcalar(sekil);
            var g = new List<CombineInstance>();
            var v = new List<CombineInstance>();
            for (int i = 0; i < parcalar.Length; i++)
            {
                var p = parcalar[i];
                var ci = new CombineInstance { mesh = IlkelAg(p.Tip), transform = Matrix4x4.TRS(p.Konum, Quaternion.Euler(p.Aci), p.Olcek) };
                (p.Vurgu ? v : g).Add(ci);
            }
            a = new[] { Birlestir(sekil + "_govde", g), Birlestir(sekil + "_vurgu", v) };
            _turAglari[(int)sekil] = a;
            return a;
        }

        static Mesh Birlestir(string ad, List<CombineInstance> l)
        {
            var m = new Mesh { name = ad };
            if (l.Count > 0) m.CombineMeshes(l.ToArray(), true, true);
            m.RecalculateBounds();
            return m;
        }

        static Parca[] Bacaklar(int cift, float yanX, float y, float onZ, float arkaZ, float kalinlik, float boy)
        {
            var l = new Parca[cift * 2];
            for (int i = 0; i < cift; i++)
            {
                float z = cift == 1 ? onZ : Mathf.Lerp(onZ, arkaZ, i / (float)(cift - 1));
                l[i * 2] = P(C, yanX, y, z, kalinlik, boy, kalinlik, 0, 0, 55);
                l[i * 2 + 1] = P(C, -yanX, y, z, kalinlik, boy, kalinlik, 0, 0, -55);
            }
            return l;
        }

        static Parca[] Birles(params Parca[][] l)
        {
            int n = 0;
            for (int i = 0; i < l.Length; i++) n += l[i].Length;
            var r = new Parca[n];
            int k = 0;
            for (int i = 0; i < l.Length; i++) for (int j = 0; j < l[i].Length; j++) r[k++] = l[i][j];
            return r;
        }

        static Parca[] Parcalar(YerTutucuSekli s)
        {
            switch (s)
            {
                case YerTutucuSekli.Insansi:
                    return new[]
                    {
                        P(C, 0.12f, 0.45f, 0, 0.18f, 0.45f, 0.18f), P(C, -0.12f, 0.45f, 0, 0.18f, 0.45f, 0.18f),
                        P(C, 0, 1.17f, 0, 0.44f, 0.38f, 0.28f), P(S, 0, 1.63f, 0.02f, 0.3f, 0.32f, 0.3f),
                        P(K, 0, 0.9f, 0, 0.46f, 0.09f, 0.31f, v: true), P(K, 0, 1.62f, 0.15f, 0.2f, 0.06f, 0.04f, v: true),
                    };
                case YerTutucuSekli.DortAyakli:
                    return Birles(new[]
                    {
                        P(C, 0, 0.75f, 0, 0.5f, 0.55f, 0.5f, 90), P(S, 0, 1.0f, 0.68f, 0.38f, 0.36f, 0.42f),
                        P(K, 0, 0.94f, 0.9f, 0.18f, 0.14f, 0.2f, v: true), P(C, 0, 0.88f, -0.62f, 0.08f, 0.25f, 0.08f, -50, v: true),
                        P(K, 0.12f, 1.2f, 0.62f, 0.07f, 0.14f, 0.05f, v: true), P(K, -0.12f, 1.2f, 0.62f, 0.07f, 0.14f, 0.05f, v: true),
                    }, Dikey(0.2f, 0.32f, 0.38f, 0.13f, 0.32f));
                case YerTutucuSekli.Solucan:
                    return new[]
                    {
                        P(S, 0, 0.22f, -0.62f, 0.4f, 0.36f, 0.4f), P(S, 0, 0.25f, -0.36f, 0.44f, 0.4f, 0.44f), P(S, 0, 0.32f, -0.1f, 0.46f, 0.44f, 0.46f),
                        P(S, 0, 0.47f, 0.12f, 0.44f, 0.42f, 0.44f), P(S, 0, 0.67f, 0.26f, 0.42f, 0.4f, 0.42f), P(S, 0, 0.86f, 0.33f, 0.4f, 0.38f, 0.4f),
                        P(S, 0, 0.9f, 0.5f, 0.2f, 0.16f, 0.1f, v: true),
                        P(K, 0, 0.4f, -0.36f, 0.46f, 0.04f, 0.1f, v: true), P(K, 0, 0.55f, -0.1f, 0.48f, 0.04f, 0.1f, v: true),
                    };
                case YerTutucuSekli.Orumcek:
                    return Birles(new[]
                    {
                        P(S, 0, 0.55f, -0.36f, 0.72f, 0.56f, 0.82f), P(S, 0, 0.47f, 0.2f, 0.42f, 0.36f, 0.42f),
                        P(S, 0.08f, 0.55f, 0.38f, 0.08f, 0.08f, 0.08f, v: true), P(S, -0.08f, 0.55f, 0.38f, 0.08f, 0.08f, 0.08f, v: true),
                        P(K, 0, 0.78f, -0.4f, 0.3f, 0.04f, 0.4f, v: true),
                    }, Bacaklar(4, 0.42f, 0.36f, 0.42f, -0.1f, 0.06f, 0.36f));
                case YerTutucuSekli.Akrep:
                    return Birles(new[]
                    {
                        P(C, 0, 0.3f, 0, 0.46f, 0.45f, 0.3f, 90),
                        P(S, 0, 0.45f, -0.5f, 0.2f, 0.2f, 0.2f, v: true), P(S, 0, 0.75f, -0.6f, 0.18f, 0.18f, 0.18f, v: true),
                        P(S, 0, 1.0f, -0.46f, 0.16f, 0.16f, 0.16f, v: true), P(S, 0, 1.06f, -0.26f, 0.12f, 0.12f, 0.16f, v: true),
                        P(S, 0.32f, 0.3f, 0.62f, 0.22f, 0.14f, 0.28f, v: true), P(S, -0.32f, 0.3f, 0.62f, 0.22f, 0.14f, 0.28f, v: true),
                        P(C, 0.22f, 0.3f, 0.42f, 0.07f, 0.16f, 0.07f, 90, 30), P(C, -0.22f, 0.3f, 0.42f, 0.07f, 0.16f, 0.07f, 90, -30),
                    }, Bacaklar(3, 0.32f, 0.2f, 0.2f, -0.25f, 0.05f, 0.22f));
                case YerTutucuSekli.Sentor:
                    return Birles(new[]
                    {
                        P(C, 0, 0.8f, -0.1f, 0.5f, 0.55f, 0.5f, 90), P(C, 0, 1.38f, 0.42f, 0.38f, 0.38f, 0.26f),
                        P(S, 0, 1.88f, 0.44f, 0.28f, 0.3f, 0.28f), P(C, 0.27f, 1.38f, 0.5f, 0.12f, 0.3f, 0.12f, 20),
                        P(C, -0.27f, 1.38f, 0.5f, 0.12f, 0.3f, 0.12f, 20), P(K, 0, 1.12f, 0.42f, 0.42f, 0.08f, 0.3f, v: true),
                        P(C, 0, 0.92f, -0.72f, 0.08f, 0.25f, 0.08f, -50, v: true),
                    }, Dikey(0.2f, 0.34f, 0.32f, 0.13f, 0.34f, -0.1f));
                case YerTutucuSekli.Kus:
                    return new[]
                    {
                        P(S, 0, 0.9f, 0, 0.55f, 0.5f, 0.75f), P(S, 0, 1.3f, 0.35f, 0.3f, 0.3f, 0.3f),
                        P(K, 0, 1.27f, 0.55f, 0.08f, 0.08f, 0.18f, v: true),
                        P(K, 0.45f, 1.0f, -0.05f, 0.6f, 0.05f, 0.4f, 0, 0, 25, v: true), P(K, -0.45f, 1.0f, -0.05f, 0.6f, 0.05f, 0.4f, 0, 0, -25, v: true),
                        P(Y, 0.12f, 0.35f, 0, 0.05f, 0.35f, 0.05f), P(Y, -0.12f, 0.35f, 0, 0.05f, 0.35f, 0.05f),
                        P(K, 0, 0.95f, -0.5f, 0.3f, 0.05f, 0.3f, 20, v: true),
                    };
                case YerTutucuSekli.Bocek:
                    return Birles(new[]
                    {
                        P(S, 0, 0.42f, -0.4f, 0.56f, 0.42f, 0.62f), P(S, 0, 0.42f, 0.05f, 0.38f, 0.34f, 0.38f), P(S, 0, 0.45f, 0.38f, 0.3f, 0.28f, 0.3f),
                        P(C, 0.08f, 0.7f, 0.5f, 0.03f, 0.2f, 0.03f, 40, 0, 15, v: true), P(C, -0.08f, 0.7f, 0.5f, 0.03f, 0.2f, 0.03f, 40, 0, -15, v: true),
                        P(K, 0, 0.62f, -0.4f, 0.06f, 0.04f, 0.6f, v: true),
                    }, Bacaklar(3, 0.32f, 0.24f, 0.2f, -0.3f, 0.05f, 0.24f));
                case YerTutucuSekli.Yilan:
                {
                    var l = new List<Parca>();
                    for (int i = 0; i < 12; i++)
                    {
                        float a = i / 12f * Mathf.PI * 2.2f, r = 0.45f - i * 0.015f;
                        l.Add(P(S, Mathf.Cos(a) * r, 0.16f + i * 0.012f, Mathf.Sin(a) * r - 0.1f, 0.3f, 0.26f, 0.3f));
                    }
                    l.Add(P(S, 0, 0.5f, 0.25f, 0.26f, 0.26f, 0.26f));
                    l.Add(P(S, 0, 0.8f, 0.3f, 0.24f, 0.24f, 0.24f));
                    l.Add(P(S, 0, 1.06f, 0.32f, 0.22f, 0.22f, 0.22f));
                    l.Add(P(S, 0, 1.2f, 0.44f, 0.28f, 0.2f, 0.36f));
                    l.Add(P(S, 0.08f, 1.26f, 0.56f, 0.06f, 0.06f, 0.06f, v: true));
                    l.Add(P(S, -0.08f, 1.26f, 0.56f, 0.06f, 0.06f, 0.06f, v: true));
                    l.Add(P(K, 0, 0.8f, 0.42f, 0.16f, 0.4f, 0.04f, v: true));
                    return l.ToArray();
                }
                case YerTutucuSekli.Ejder:
                    return Birles(new[]
                    {
                        P(C, 0, 1.2f, 0, 0.9f, 1.0f, 0.9f, 90), P(C, 0, 1.8f, 0.9f, 0.3f, 0.5f, 0.3f, 40),
                        P(S, 0, 2.25f, 1.3f, 0.45f, 0.4f, 0.6f), P(C, 0, 1.0f, -1.3f, 0.22f, 0.7f, 0.22f, -70),
                        P(K, 1.1f, 1.9f, -0.1f, 1.6f, 0.06f, 1.0f, 0, 0, 30, v: true), P(K, -1.1f, 1.9f, -0.1f, 1.6f, 0.06f, 1.0f, 0, 0, -30, v: true),
                        P(C, 0.14f, 2.5f, 1.15f, 0.06f, 0.18f, 0.06f, -30, v: true), P(C, -0.14f, 2.5f, 1.15f, 0.06f, 0.18f, 0.06f, -30, v: true),
                        P(K, 0, 1.75f, -0.2f, 0.12f, 0.2f, 1.4f, v: true),
                    }, Dikey(0.42f, 0.5f, 0.55f, 0.24f, 0.5f));
                case YerTutucuSekli.Anit:
                    return new[]
                    {
                        P(K, 0, 0.25f, 0, 1.4f, 0.5f, 1.4f, v: true), P(K, 0, 1.6f, 0, 0.6f, 2.2f, 0.6f),
                        P(K, 0, 2.85f, 0, 0.45f, 0.3f, 0.45f, 0, 45, 0, v: true), P(S, 0, 1.8f, 0.31f, 0.2f, 0.2f, 0.05f, v: true),
                    };
                default:
                    return new[] { P(C, 0, 0.65f, 0, 0.6f, 0.65f, 0.6f), P(S, 0, 1.15f, 0.15f, 0.3f, 0.3f, 0.3f, v: true) };
            }
        }

        // Dört ayak (silindir): yanX, y (yarı boy), zOn (±), kalınlık, yarı boy, merkez z
        static Parca[] Dikey(float yanX, float y, float z, float kalinlik, float yariBoy, float merkez = 0f) => new[]
        {
            P(Y, yanX, y, merkez + z, kalinlik, yariBoy, kalinlik), P(Y, -yanX, y, merkez + z, kalinlik, yariBoy, kalinlik),
            P(Y, yanX, y, merkez - z, kalinlik, yariBoy, kalinlik), P(Y, -yanX, y, merkez - z, kalinlik, yariBoy, kalinlik),
        };
    }
}
