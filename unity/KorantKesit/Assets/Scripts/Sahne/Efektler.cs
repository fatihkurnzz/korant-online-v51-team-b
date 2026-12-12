// Prosedürel efektler: 5 parçacık hazır ayarı (kesik kıvılcımı, ateş patlaması, buz kırıkları, şimşek, şifa/kutsal ışık)
// + duman, parıltı, mermi, kalkan baloncuğu, meşale alevi. Hepsi kodla kurulur ve kendini yok eder.
// Malzemeler Malzemeler.cs'ten gelir (URP: "Universal Render Pipeline/Particles/Unlit"; renk her zaman Malzemeler.RenkVer ile).
using System;
using System.Collections;
using UnityEngine;

namespace Korant.Sahne
{
    public enum EfektTuru { Kesik, Ates, Buz, Simsek, Kutsal, Karanlik }

    /// <summary>Basit süreli canlandırma: her karede adim(0..1) çağırır, bitince nesneyi (ya da yalnız kendini) yok eder.</summary>
    public sealed class Canlandirici : MonoBehaviour
    {
        float sure, t;
        Action<float> adim;
        bool yokEt;

        public static Canlandirici Baslat(GameObject go, float sure, Action<float> adim, bool sonundaYokEt = true)
        {
            var c = go.AddComponent<Canlandirici>();
            c.sure = Mathf.Max(0.0001f, sure);
            c.adim = adim;
            c.yokEt = sonundaYokEt;
            return c;
        }

        void Update()
        {
            t += Time.deltaTime;
            float k = Mathf.Clamp01(t / sure);
            try { adim?.Invoke(k); }
            catch (Exception e) { Debug.LogException(e); k = 1f; }
            if (k >= 1f)
            {
                if (yokEt) Destroy(gameObject);
                else Destroy(this);
            }
        }
    }

    public static class Efektler
    {
        public static Color Renk(EfektTuru t)
        {
            switch (t)
            {
                case EfektTuru.Ates: return new Color(1f, 0.52f, 0.12f);
                case EfektTuru.Buz: return new Color(0.6f, 0.88f, 1f);
                case EfektTuru.Simsek: return new Color(0.7f, 0.82f, 1f);
                case EfektTuru.Kutsal: return new Color(1f, 0.93f, 0.55f);
                case EfektTuru.Karanlik: return new Color(0.62f, 0.28f, 0.95f);
                default: return new Color(1f, 0.9f, 0.65f);
            }
        }

        /// <summary>Yetenek kimliği / adı / anim türü / fx 'el' alanından efekt türü çıkarır.</summary>
        public static EfektTuru TurBul(string id, string ad, string anim, string el)
        {
            if (el == "fire") return EfektTuru.Ates;
            if (el == "ice") return EfektTuru.Buz;
            if (el == "bolt") return EfektTuru.Simsek;
            string s = ((id ?? "") + " " + (ad ?? "")).ToLowerInvariant();
            if (anim == "heal" || Icerir(s, "sifa", "şifa", "kutsal", "heal", "holy", "dua", "nur", "ışık", "isik", "diril")) return EfektTuru.Kutsal;
            if (Icerir(s, "ates", "ateş", "alev", "kor", "fire", "flame", "göktaşı", "goktasi", "meteor")) return EfektTuru.Ates;
            if (Icerir(s, "buz", "ayaz", "don", "kırağı", "kar ", "ice", "frost", "soğuk")) return EfektTuru.Buz;
            if (Icerir(s, "şimşek", "simsek", "yıldırım", "yildirim", "bolt", "thunder", "kıvılcım", "elektrik")) return EfektTuru.Simsek;
            if (Icerir(s, "lanet", "kara", "karanlık", "curse", "shadow", "gölge", "zehir", "çürü")) return EfektTuru.Karanlik;
            if (anim == "buff") return EfektTuru.Kutsal;
            if (anim == "meteor") return EfektTuru.Ates;
            if (anim == "bolt") return EfektTuru.Simsek;
            return EfektTuru.Kesik;
        }

        static bool Icerir(string s, params string[] k)
        {
            foreach (var x in k) if (s.Contains(x)) return true;
            return false;
        }

        // ---------- Parçacık kurulum yardımcıları ----------

        static ParticleSystem Yeni(string ad, Vector3 konum, Material mat, float sure = 1f)
        {
            var go = new GameObject(ad);
            go.transform.position = konum;
            var ps = go.AddComponent<ParticleSystem>();
            ps.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            var main = ps.main;
            main.playOnAwake = false;
            main.loop = false;
            main.duration = sure;
            main.simulationSpace = ParticleSystemSimulationSpace.World;
            main.scalingMode = ParticleSystemScalingMode.Hierarchy;
            main.maxParticles = 200;
            var em = ps.emission;
            em.rateOverTime = 0f;
            var sh = ps.shape;
            sh.enabled = true;
            sh.shapeType = ParticleSystemShapeType.Sphere;
            sh.radius = 0.2f;
            var r = go.GetComponent<ParticleSystemRenderer>();
            r.sharedMaterial = mat;
            r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            r.receiveShadows = false;
            return ps;
        }

        static void Patlat(ParticleSystem ps, int adet, float omur)
        {
            var em = ps.emission;
            em.SetBursts(new[] { new ParticleSystem.Burst(0f, (short)adet) });
            ps.Play();
            UnityEngine.Object.Destroy(ps.gameObject, ps.main.duration + omur + 0.5f);
        }

        static void RenkGecisi(ParticleSystem ps, Color a, Color b, Color c, float alfaBas = 1f)
        {
            var col = ps.colorOverLifetime;
            col.enabled = true;
            var g = new Gradient();
            g.SetKeys(
                new[] { new GradientColorKey(a, 0f), new GradientColorKey(b, 0.4f), new GradientColorKey(c, 1f) },
                new[] { new GradientAlphaKey(alfaBas, 0f), new GradientAlphaKey(alfaBas * 0.8f, 0.5f), new GradientAlphaKey(0f, 1f) });
            col.color = new ParticleSystem.MinMaxGradient(g);
        }

        static void BoyEgrisi(ParticleSystem ps, float bas, float son)
        {
            var sz = ps.sizeOverLifetime;
            sz.enabled = true;
            sz.size = new ParticleSystem.MinMaxCurve(1f, AnimationCurve.EaseInOut(0f, bas, 1f, son));
        }

        static void Uzat(ParticleSystem ps, float hiz, float uzunluk)
        {
            var r = ps.GetComponent<ParticleSystemRenderer>();
            r.renderMode = ParticleSystemRenderMode.Stretch;
            r.velocityScale = hiz;
            r.lengthScale = uzunluk;
        }

        static void Parlama(Vector3 konum, Color renk, float boy)
        {
            var ps = Yeni("Parlama", konum, Malzemeler.ParcacikEkle, 0.1f);
            var m = ps.main;
            m.startLifetime = 0.16f;
            m.startSpeed = 0f;
            m.startSize = boy;
            m.startColor = renk;
            BoyEgrisi(ps, 0.6f, 1.4f);
            RenkGecisi(ps, renk, renk, renk);
            Patlat(ps, 1, 0.2f);
        }

        // ---------- 5 hazır ayar ----------

        /// <summary>Fiziksel vuruş: kıvılcım + parlama.</summary>
        public static void KesikKivilcim(Vector3 konum, Color? renk = null)
        {
            var c = renk ?? Renk(EfektTuru.Kesik);
            var ps = Yeni("Kivilcim", konum, Malzemeler.ParcacikKivilcim, 0.1f);
            var m = ps.main;
            m.startLifetime = new ParticleSystem.MinMaxCurve(0.15f, 0.35f);
            m.startSpeed = new ParticleSystem.MinMaxCurve(5f, 11f);
            m.startSize = new ParticleSystem.MinMaxCurve(0.05f, 0.12f);
            m.startColor = new ParticleSystem.MinMaxGradient(Color.white, c);
            m.gravityModifier = 1.2f;
            Uzat(ps, 0.06f, 1.5f);
            RenkGecisi(ps, Color.white, c, new Color(1f, 0.4f, 0.1f));
            Patlat(ps, 32, 0.4f);
            Parlama(konum, c, 1.4f);
        }

        public static void AtesPatlamasi(Vector3 konum, float olcek = 1f)
        {
            var ps = Yeni("AtesPatlamasi", konum, Malzemeler.ParcacikEkle, 0.1f);
            var sh = ps.shape; sh.radius = 0.35f * olcek;
            var m = ps.main;
            m.startLifetime = new ParticleSystem.MinMaxCurve(0.4f, 0.8f);
            m.startSpeed = new ParticleSystem.MinMaxCurve(1.2f * olcek, 3.5f * olcek);
            m.startSize = new ParticleSystem.MinMaxCurve(0.45f * olcek, 0.95f * olcek);
            m.startColor = new ParticleSystem.MinMaxGradient(new Color(1f, 0.85f, 0.3f), new Color(1f, 0.45f, 0.1f));
            m.gravityModifier = -0.35f;
            BoyEgrisi(ps, 0.7f, 1.6f);
            RenkGecisi(ps, new Color(1f, 0.9f, 0.5f), new Color(1f, 0.45f, 0.08f), new Color(0.35f, 0.05f, 0.02f));
            Patlat(ps, (int)(40 * olcek), 0.9f);

            var kor = Yeni("Kor", konum, Malzemeler.ParcacikKivilcim, 0.1f);
            var km = kor.main;
            km.startLifetime = new ParticleSystem.MinMaxCurve(0.5f, 1f);
            km.startSpeed = new ParticleSystem.MinMaxCurve(2f, 6f);
            km.startSize = new ParticleSystem.MinMaxCurve(0.04f, 0.09f);
            km.startColor = new Color(1f, 0.6f, 0.2f);
            km.gravityModifier = 0.4f;
            Uzat(kor, 0.05f, 1.2f);
            Patlat(kor, 18, 1f);
            Parlama(konum, new Color(1f, 0.6f, 0.2f), 2.2f * olcek);
        }

        public static void BuzKiriklari(Vector3 konum)
        {
            var c = Renk(EfektTuru.Buz);
            var ps = Yeni("BuzKiriklari", konum, Malzemeler.ParcacikKivilcim, 0.1f);
            var m = ps.main;
            m.startLifetime = new ParticleSystem.MinMaxCurve(0.4f, 0.75f);
            m.startSpeed = new ParticleSystem.MinMaxCurve(3.5f, 8f);
            m.startSize = new ParticleSystem.MinMaxCurve(0.08f, 0.2f);
            m.startColor = new ParticleSystem.MinMaxGradient(Color.white, c);
            m.gravityModifier = 1.6f;
            Uzat(ps, 0.04f, 3f);
            RenkGecisi(ps, Color.white, c, new Color(0.3f, 0.6f, 1f));
            Patlat(ps, 36, 0.8f);

            var sis = Yeni("BuzSisi", konum, Malzemeler.ParcacikKarisim, 0.1f);
            var sm = sis.main;
            sm.startLifetime = new ParticleSystem.MinMaxCurve(0.6f, 1.1f);
            sm.startSpeed = new ParticleSystem.MinMaxCurve(0.3f, 1.2f);
            sm.startSize = new ParticleSystem.MinMaxCurve(0.6f, 1.2f);
            sm.startColor = new Color(0.75f, 0.9f, 1f, 0.5f);
            BoyEgrisi(sis, 0.6f, 1.5f);
            RenkGecisi(sis, new Color(0.85f, 0.95f, 1f), c, c, 0.55f);
            Patlat(sis, 12, 1.2f);
            Parlama(konum, c, 1.6f);
        }

        /// <summary>Şimşek: titreyen kırık çizgi + kıvılcımlar. `kaynak` null ise gökten iner.</summary>
        public static void Simsek(Vector3 hedef, Vector3? kaynak = null, Color? renk = null)
        {
            var c = renk ?? Renk(EfektTuru.Simsek);
            Vector3 bas = kaynak ?? (hedef + new Vector3(-0.6f, 7f, 0.4f));
            var go = new GameObject("Simsek");
            var lr = go.AddComponent<LineRenderer>();
            lr.useWorldSpace = true;
            lr.positionCount = 12;
            lr.widthMultiplier = 0.11f;
            lr.sharedMaterial = Malzemeler.Bagla(go, Malzemeler.Saydam(Color.white));
            lr.startColor = Color.white;
            lr.endColor = c;
            lr.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            var noktalar = new Vector3[12];
            float sonrakiYenile = 0f;
            Canlandirici.Baslat(go, 0.32f, k =>
            {
                if (k >= sonrakiYenile)
                {
                    sonrakiYenile = k + 0.18f;
                    for (int i = 0; i < noktalar.Length; i++)
                    {
                        float f = i / (float)(noktalar.Length - 1);
                        var p = Vector3.Lerp(bas, hedef, f);
                        if (i > 0 && i < noktalar.Length - 1)
                            p += new Vector3(UnityEngine.Random.Range(-0.35f, 0.35f), UnityEngine.Random.Range(-0.2f, 0.2f), UnityEngine.Random.Range(-0.35f, 0.35f));
                        noktalar[i] = p;
                    }
                    lr.SetPositions(noktalar);
                }
                var a = 1f - k * k;
                lr.startColor = new Color(1f, 1f, 1f, a);
                lr.endColor = new Color(c.r, c.g, c.b, a);
                lr.widthMultiplier = 0.11f * (1.2f - k);
            });
            KesikKivilcim(hedef, c);
            Parlama(hedef, c, 2.4f);
        }

        /// <summary>Şifa / kutsal ışık: yükselen parıltılar + yerde parlama halkası.</summary>
        public static void KutsalIsik(Vector3 ayakKonumu, Color renk, float yukseklik = 1.8f)
        {
            var ps = Yeni("KutsalIsik", ayakKonumu + Vector3.up * 0.1f, Malzemeler.ParcacikEkle, 0.5f);
            var sh = ps.shape;
            sh.shapeType = ParticleSystemShapeType.Circle;
            sh.radius = 0.55f;
            sh.rotation = new Vector3(-90f, 0f, 0f); // XZ düzlemine yatır
            var m = ps.main;
            m.startLifetime = new ParticleSystem.MinMaxCurve(0.6f, 1.1f);
            m.startSpeed = new ParticleSystem.MinMaxCurve(0.05f, 0.3f);
            m.startSize = new ParticleSystem.MinMaxCurve(0.12f, 0.3f);
            m.startColor = new ParticleSystem.MinMaxGradient(Color.white, renk);
            m.gravityModifier = -0.35f * yukseklik / 1.8f;
            var em = ps.emission;
            em.rateOverTime = 70f;
            BoyEgrisi(ps, 1f, 0.2f);
            RenkGecisi(ps, Color.white, renk, renk);
            ps.Play();
            UnityEngine.Object.Destroy(ps.gameObject, 2.2f);

            var halka = Malzemeler.HalkaOlustur(null, new Color(renk.r, renk.g, renk.b, 0.8f), 0.4f, "IsikHalkasi");
            halka.transform.position = ayakKonumu + Vector3.up * 0.05f;
            var mr = halka.GetComponent<MeshRenderer>();
            Canlandirici.Baslat(halka, 0.7f, k =>
            {
                halka.transform.localScale = Vector3.one * Mathf.Lerp(0.4f, 1.3f, k);
                Malzemeler.RenkVer(mr.sharedMaterial, new Color(renk.r, renk.g, renk.b, 0.8f * (1f - k)));
            });
            Parlama(ayakKonumu + Vector3.up * yukseklik * 0.5f, renk, 1.6f);
        }

        // ---------- Ek efektler ----------

        public static void Duman(Vector3 konum, float olcek = 1f)
        {
            var ps = Yeni("Duman", konum, Malzemeler.ParcacikKarisim, 0.4f);
            var sh = ps.shape; sh.radius = 0.5f * olcek;
            var m = ps.main;
            m.startLifetime = new ParticleSystem.MinMaxCurve(1.2f, 2f);
            m.startSpeed = new ParticleSystem.MinMaxCurve(0.2f, 0.9f);
            m.startSize = new ParticleSystem.MinMaxCurve(0.7f * olcek, 1.3f * olcek);
            m.startColor = new Color(0.3f, 0.28f, 0.27f, 0.65f);
            m.gravityModifier = -0.06f;
            BoyEgrisi(ps, 0.6f, 2f);
            RenkGecisi(ps, new Color(0.35f, 0.32f, 0.3f), new Color(0.25f, 0.24f, 0.24f), new Color(0.15f, 0.15f, 0.15f), 0.7f);
            Patlat(ps, 26, 2.2f);
        }

        public static void Parilti(Vector3 konum, Color renk)
        {
            var ps = Yeni("Parilti", konum, Malzemeler.ParcacikEkle, 0.3f);
            var sh = ps.shape; sh.radius = 0.6f;
            var m = ps.main;
            m.startLifetime = new ParticleSystem.MinMaxCurve(0.5f, 1f);
            m.startSpeed = new ParticleSystem.MinMaxCurve(0.1f, 0.8f);
            m.startSize = new ParticleSystem.MinMaxCurve(0.08f, 0.22f);
            m.startColor = new ParticleSystem.MinMaxGradient(Color.white, renk);
            m.gravityModifier = -0.25f;
            var sz = ps.sizeOverLifetime;
            sz.enabled = true;
            var egri = new AnimationCurve(new Keyframe(0f, 0f), new Keyframe(0.2f, 1f), new Keyframe(0.5f, 0.4f), new Keyframe(0.7f, 1f), new Keyframe(1f, 0f));
            sz.size = new ParticleSystem.MinMaxCurve(1f, egri);
            Patlat(ps, 30, 1.1f);
        }

        public static void KucukAlev(Vector3 konum, Color renk)
        {
            var ps = Yeni("KucukAlev", konum, Malzemeler.ParcacikEkle, 0.1f);
            var m = ps.main;
            m.startLifetime = new ParticleSystem.MinMaxCurve(0.3f, 0.6f);
            m.startSpeed = new ParticleSystem.MinMaxCurve(0.3f, 1.2f);
            m.startSize = new ParticleSystem.MinMaxCurve(0.15f, 0.35f);
            m.startColor = renk;
            m.gravityModifier = -0.3f;
            RenkGecisi(ps, Color.white, renk, renk * 0.3f);
            Patlat(ps, 12, 0.6f);
        }

        /// <summary>Meşale alevi (sürekli).</summary>
        public static void SurekliAlev(Transform ebeveyn)
        {
            var ps = Yeni("MesaleAlevi", ebeveyn.position, Malzemeler.ParcacikEkle, 1f);
            ps.transform.SetParent(ebeveyn, true);
            var sh = ps.shape; sh.radius = 0.08f;
            var m = ps.main;
            m.loop = true;
            m.startLifetime = new ParticleSystem.MinMaxCurve(0.4f, 0.7f);
            m.startSpeed = new ParticleSystem.MinMaxCurve(0.2f, 0.6f);
            m.startSize = new ParticleSystem.MinMaxCurve(0.25f, 0.45f);
            m.startColor = new Color(1f, 0.6f, 0.2f);
            m.gravityModifier = -0.4f;
            var em = ps.emission; em.rateOverTime = 28f;
            BoyEgrisi(ps, 1f, 0.2f);
            RenkGecisi(ps, new Color(1f, 0.85f, 0.4f), new Color(1f, 0.45f, 0.1f), new Color(0.4f, 0.05f, 0f));
            ps.Play();
        }

        /// <summary>Mermi (büyü topu / ok). Varışa kadar bekletir.</summary>
        public static IEnumerator Mermi(Vector3 bas, Vector3 son, EfektTuru tur, float sure, bool ok = false)
        {
            var c = Renk(tur);
            var go = new GameObject(ok ? "Ok" : "Mermi");
            go.transform.position = bas;
            if (ok)
            {
                var govde = GameObject.CreatePrimitive(PrimitiveType.Cube);
                UnityEngine.Object.Destroy(govde.GetComponent<Collider>());
                govde.transform.SetParent(go.transform, false);
                govde.transform.localScale = new Vector3(0.04f, 0.04f, 0.7f);
                govde.GetComponent<Renderer>().sharedMaterial = Malzemeler.Bagla(go, Malzemeler.Saydam(new Color(0.9f, 0.85f, 0.7f, 1f)));
            }
            else
            {
                var cekirdek = GameObject.CreatePrimitive(PrimitiveType.Sphere);
                UnityEngine.Object.Destroy(cekirdek.GetComponent<Collider>());
                cekirdek.transform.SetParent(go.transform, false);
                cekirdek.transform.localScale = Vector3.one * 0.25f;
                cekirdek.GetComponent<Renderer>().sharedMaterial = Malzemeler.Bagla(go, Malzemeler.Saydam(Color.Lerp(c, Color.white, 0.5f)));
            }
            // iz
            var ps = go.AddComponent<ParticleSystem>();
            ps.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            var m = ps.main;
            m.loop = true;
            m.simulationSpace = ParticleSystemSimulationSpace.World;
            m.startLifetime = ok ? 0.15f : 0.3f;
            m.startSpeed = 0f;
            m.startSize = ok ? 0.08f : 0.35f;
            m.startColor = c;
            var em = ps.emission; em.rateOverTime = 90f;
            var sh = ps.shape; sh.shapeType = ParticleSystemShapeType.Sphere; sh.radius = 0.05f;
            BoyEgrisi(ps, 1f, 0f);
            go.GetComponent<ParticleSystemRenderer>().sharedMaterial = Malzemeler.ParcacikEkle;
            ps.Play();

            float yay = ok ? 0.8f : 0.4f;
            float t = 0f;
            Vector3 onceki = bas;
            while (t < sure)
            {
                t += Time.deltaTime;
                float k = Mathf.Clamp01(t / sure);
                var p = Vector3.Lerp(bas, son, k) + Vector3.up * Mathf.Sin(k * Mathf.PI) * yay;
                go.transform.position = p;
                var yon = p - onceki;
                if (yon.sqrMagnitude > 1e-6f) go.transform.rotation = Quaternion.LookRotation(yon);
                onceki = p;
                yield return null;
            }
            ps.Stop(true, ParticleSystemStopBehavior.StopEmitting);
            foreach (Transform ch in go.transform) ch.gameObject.SetActive(false);
            UnityEngine.Object.Destroy(go, 0.5f);
        }

        /// <summary>Gökten düşen ateş topu (göktaşı) — varışta patlar.</summary>
        public static IEnumerator Goktasi(Vector3 hedef, EfektTuru tur, float sure)
        {
            var bas = hedef + new Vector3(-2.5f, 8f, 1.5f);
            yield return Mermi(bas, hedef, tur, sure);
            if (tur == EfektTuru.Buz) BuzKiriklari(hedef);
            else if (tur == EfektTuru.Karanlik) KutsalIsik(hedef - Vector3.up * 0.8f, Renk(tur));
            else AtesPatlamasi(hedef, 1.2f);
        }

        /// <summary>Mavimsi kalkan baloncuğu (guard / ward / shield).</summary>
        public static void KalkanBaloncugu(Transform birim, float boy, Color? renk = null)
        {
            var c = renk ?? new Color(0.4f, 0.7f, 1f, 0.35f);
            var go = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            go.name = "KalkanBaloncugu";
            UnityEngine.Object.Destroy(go.GetComponent<Collider>());
            go.transform.SetParent(birim, false);
            go.transform.localPosition = Vector3.up * boy * 0.55f;
            var mr = go.GetComponent<MeshRenderer>();
            var mat = Malzemeler.Bagla(go, Malzemeler.Saydam(c));
            mr.sharedMaterial = mat;
            mr.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            Vector3 hedefOlcek = new Vector3(boy * 0.75f, boy * 0.68f, boy * 0.75f);
            Canlandirici.Baslat(go, 1.1f, k =>
            {
                float s = k < 0.15f ? Mathf.SmoothStep(0f, 1.1f, k / 0.15f) : Mathf.Lerp(1.1f, 1f, Mathf.Clamp01((k - 0.15f) / 0.1f));
                go.transform.localScale = hedefOlcek * s;
                float a = k < 0.7f ? c.a : Mathf.Lerp(c.a, 0f, (k - 0.7f) / 0.3f);
                float nabiz = 1f + 0.25f * Mathf.Sin(k * 30f);
                Malzemeler.RenkVer(mat, new Color(c.r, c.g, c.b, a * nabiz));
            });
        }
    }
}
