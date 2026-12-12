// Tek birimin sahnedeki görseli: model, renk, Legacy animasyon, prosedürel hamle/vuruş/ölüm, halkalar, tıklama.
// Hiyerarşi: kök (bu bileşen + CapsuleCollider; yürür/döner) → "Beden" (hamle/geri itme/düşme ofsetleri) → "Model" (ölçek/yön düzeltme) → glTF.
using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.EventSystems;

namespace Korant.Sahne
{
    public sealed class BirimGorsel : MonoBehaviour, IPointerClickHandler
    {
        /// <summary>Birim tıklandığında (fizik ışını; kameradaki PhysicsRaycaster ile).</summary>
        public static Action<int> Tiklandi;

        public int Id;
        public BirimBilgi Bilgi;
        public Gorunum Gorunum;
        public Vector3 YuvaKonumu;
        public Quaternion YuvaYonu;
        public double Can, CanMax = 1, Mp, MpMax;
        public bool Canli = true;
        public readonly List<string> Durumlar = new List<string>();
        public float Boy = 1.8f;
        public bool Hazir;
        public bool Gorunur = true; // ölüp yere gömüldükten sonra false (çubuk gizlenir)

        Transform beden, model;
        Animation anim;
        readonly Dictionary<string, string> klipAdlari = new Dictionary<string, string>();
        readonly List<Material> malzemeler = new List<Material>();
        readonly List<Color> tabanRenkler = new List<Color>();
        readonly List<int> renkOzellikleri = new List<int>();
        CapsuleCollider kapsul;
        GameObject aktifHalka, hedefHalka;
        Material hedefHalkaMat;
        Color hedefHalkaRenk;
        Coroutine flasCo, geriItCo;
        Vector3 bedenTaban = Vector3.zero;
        bool olumBasladi;

        static readonly int[] RenkAdlari =
        {
            // Sıra önemli: glTFast'in kendi shader'ları (Built-in "glTF/..." ve URP "Shader Graphs/glTF-...") ana rengi
            // baseColorFactor'da tutar; URP Lit/Unlit _BaseColor, eski Standard _Color kullanır.
            Shader.PropertyToID("baseColorFactor"),
            Shader.PropertyToID("_BaseColor"),
            Shader.PropertyToID("_Color"),
        };

        public Transform Beden => beden;
        public Vector3 BasUstu => (beden != null ? beden.position : transform.position) + Vector3.up * (Boy + 0.25f);
        public Vector3 Gogus => (beden != null ? beden.position : transform.position) + Vector3.up * (Boy * 0.6f);
        public Vector3 Ayak => transform.position;
        public Vector3 Ileri => transform.forward;

        public static BirimGorsel Olustur(BirimBilgi b, Transform ebeveyn, Vector3 konum, Quaternion yon)
        {
            var go = new GameObject("Birim_" + b.Id + "_" + b.Ad);
            go.transform.SetParent(ebeveyn, false);
            go.transform.position = konum;
            go.transform.rotation = yon;
            var g = go.AddComponent<BirimGorsel>();
            g.Id = b.Id;
            g.Bilgi = b;
            g.Gorunum = ModelAyarlari.Bul(b);
            g.Boy = g.Gorunum.Boy;
            g.CanMax = Math.Max(1, b.CanMax);
            g.Can = g.CanMax;
            g.MpMax = b.MpMax;
            g.Mp = b.MpMax;
            g.beden = new GameObject("Beden").transform;
            g.beden.SetParent(go.transform, false);
            g.model = new GameObject("Model").transform;
            g.model.SetParent(g.beden, false);
            g.kapsul = go.AddComponent<CapsuleCollider>();
            g.kapsul.center = new Vector3(0, g.Boy * 0.5f, 0);
            g.kapsul.height = g.Boy;
            g.kapsul.radius = 0.5f;
            g.aktifHalka = Malzemeler.HalkaOlustur(go.transform, new Color(1f, 0.78f, 0.25f, 0.9f), 0.8f, "AktifHalka");
            g.aktifHalka.SetActive(false);
            g.hedefHalka = Malzemeler.HalkaOlustur(go.transform, new Color(1f, 0.25f, 0.2f, 0.9f), 0.95f, "HedefHalka");
            g.hedefHalkaMat = g.hedefHalka.GetComponent<MeshRenderer>().sharedMaterial;
            g.hedefHalka.SetActive(false);
            return g;
        }

        public IEnumerator ModelKur(ModelFabrikasi fabrika)
        {
            yield return fabrika.Ornekle(Gorunum.Model, model, null);
            if (this == null) yield break; // oturum sırasında yok edildiyse
            Olcekle();
            model.localRotation = Quaternion.Euler(0f, Gorunum.YonDuzeltme, 0f);
            Renklendir();
            anim = model.GetComponentInChildren<Animation>(true);
            if (anim != null)
            {
                anim.cullingType = AnimationCullingType.AlwaysAnimate;
                anim.playAutomatically = false;
                foreach (AnimationState st in anim)
                {
                    var ad = st.name;
                    if (!klipAdlari.ContainsKey(ad.ToLowerInvariant())) klipAdlari[ad.ToLowerInvariant()] = ad;
                }
            }
            foreach (var smr in model.GetComponentsInChildren<SkinnedMeshRenderer>(true)) smr.updateWhenOffscreen = true;
            Hazir = true;
            Oynat(Gorunum.Klipler.Bekle, true, 0f);
        }

        void Olcekle()
        {
            var b = Sinirlar();
            if (b.size.y > 0.01f && b.size.y < 1000f)
            {
                float s = Boy / b.size.y;
                model.localScale = Vector3.one * s;
                b = Sinirlar();
                model.position += Vector3.up * (transform.position.y - b.min.y);
            }
        }

        Bounds Sinirlar()
        {
            var rs = model.GetComponentsInChildren<Renderer>(true);
            if (rs.Length == 0) return new Bounds(transform.position, Vector3.zero);
            var b = rs[0].bounds;
            for (int i = 1; i < rs.Length; i++) b.Encapsulate(rs[i].bounds);
            return b;
        }

        void Renklendir()
        {
            var renk = Gorunum.Renk;
            foreach (var r in model.GetComponentsInChildren<Renderer>(true))
            {
                var mats = r.materials; // örnek kopyalar (glTF içe aktarımının ortak malzemelerine dokunmaz)
                foreach (var m in mats)
                {
                    if (m == null) continue;
                    int ozellik = -1;
                    foreach (var id in RenkAdlari) if (m.HasProperty(id)) { ozellik = id; break; }
                    if (ozellik == -1) continue;
                    var orj = m.GetColor(ozellik);
                    float parlak = orj.r * 0.3f + orj.g * 0.59f + orj.b * 0.11f;
                    var hedef = renk * Mathf.Lerp(0.55f, 1.25f, Mathf.Clamp01(parlak));
                    var yeni = Color.Lerp(orj, hedef, Gorunum.RenkOrani);
                    yeni.a = orj.a;
                    m.SetColor(ozellik, yeni);
                    malzemeler.Add(m);
                    tabanRenkler.Add(yeni);
                    renkOzellikleri.Add(ozellik);
                }
                r.materials = mats;
            }
        }

        // ---------- Animasyon ----------

        public bool KlipVar(string ad) => anim != null && !string.IsNullOrEmpty(ad) && klipAdlari.ContainsKey(ad.ToLowerInvariant());

        public bool Oynat(string ad, bool dongu, float gecis = 0.2f, float hiz = 1f)
        {
            if (!KlipVar(ad)) return false;
            var gercek = klipAdlari[ad.ToLowerInvariant()];
            var st = anim[gercek];
            if (st == null) return false;
            st.wrapMode = dongu ? WrapMode.Loop : WrapMode.ClampForever;
            st.speed = hiz;
            if (gecis <= 0f) anim.Play(gercek);
            else anim.CrossFade(gercek, gecis);
            return true;
        }

        public void Bekle() => Oynat(Gorunum.Klipler.Bekle, true);

        // ---------- Hareket ----------

        /// <summary>Yerine koşar/yürür, yüzünü hedefe çevirir.</summary>
        public IEnumerator Git(Vector3 hedef, float hiz, bool kos)
        {
            hedef.y = transform.position.y;
            var fark = hedef - transform.position;
            if (fark.sqrMagnitude < 0.0004f) yield break;
            if (!Oynat(kos ? Gorunum.Klipler.Kos : Gorunum.Klipler.Yuru, true, 0.12f, kos ? 1.1f : 1f))
                Oynat(Gorunum.Klipler.Yuru, true, 0.12f);
            var hedefYon = Quaternion.LookRotation(new Vector3(fark.x, 0, fark.z).normalized);
            while (this != null)
            {
                transform.rotation = Quaternion.Slerp(transform.rotation, hedefYon, Mathf.Clamp01(Time.deltaTime * 14f));
                transform.position = Vector3.MoveTowards(transform.position, hedef, hiz * Time.deltaTime);
                // hafif zıplama (klip yoksa da canlı görünsün)
                if (beden != null) beden.localPosition = bedenTaban + Vector3.up * Mathf.Abs(Mathf.Sin(Time.time * (kos ? 16f : 9f))) * (anim == null ? 0.12f : 0f);
                if ((transform.position - hedef).sqrMagnitude < 0.0004f) break;
                yield return null;
            }
            if (this == null) yield break;
            transform.position = hedef;
            beden.localPosition = bedenTaban;
        }

        public IEnumerator Don(Quaternion hedef, float sure = 0.2f)
        {
            var bas = transform.rotation;
            float t = 0f;
            while (t < sure && this != null)
            {
                t += Time.deltaTime;
                transform.rotation = Quaternion.Slerp(bas, hedef, Mathf.SmoothStep(0, 1, t / sure));
                yield return null;
            }
            if (this != null) transform.rotation = hedef;
        }

        public IEnumerator YuvayaDon(float hiz = 7f)
        {
            yield return Git(YuvaKonumu, hiz, true);
            if (this == null) yield break;
            Bekle();
            yield return Don(YuvaYonu, 0.18f);
        }

        /// <summary>Saldırı atılımı: hızla ileri + ölçek vuruşu, sonra geri. `vurus` anında çağrılır.</summary>
        public IEnumerator Hamle(Action vurus, float mesafe = 0.7f)
        {
            if (KlipVar(Gorunum.Klipler.Saldiri)) Oynat(Gorunum.Klipler.Saldiri, false, 0.05f);
            Vector3 ileri = Vector3.forward * mesafe;
            // hazırlık (hafif geri)
            yield return Tween(0.08f, k => { beden.localPosition = bedenTaban - ileri * 0.25f * k; beden.localScale = Vector3.one * (1f - 0.06f * k); });
            // atılım
            yield return Tween(0.07f, k => { beden.localPosition = bedenTaban + ileri * Mathf.Lerp(-0.25f, 1f, k); beden.localScale = Vector3.one * Mathf.Lerp(0.94f, 1.18f, k); });
            vurus?.Invoke();
            yield return Tween(0.22f, k => { beden.localPosition = bedenTaban + ileri * (1f - k); beden.localScale = Vector3.one * Mathf.Lerp(1.18f, 1f, k); });
            if (this != null) { beden.localPosition = bedenTaban; beden.localScale = Vector3.one; }
        }

        /// <summary>Büyü/şifa hazırlığı: hafif yükselip parlama.</summary>
        public IEnumerator Buyu(Color renk)
        {
            if (!Oynat(Gorunum.Klipler.Buyu, false, 0.1f)) Oynat(Gorunum.Klipler.Onay, false, 0.1f, 1.6f);
            Flas(renk, 0.5f, 0.45f);
            yield return Tween(0.18f, k => { beden.localPosition = bedenTaban + Vector3.up * 0.15f * k; beden.localScale = Vector3.one * (1f + 0.08f * k); });
            yield return Tween(0.18f, k => { beden.localPosition = bedenTaban + Vector3.up * 0.15f * (1 - k); beden.localScale = Vector3.one * (1.08f - 0.08f * k); });
            if (this != null) Bekle();
        }

        IEnumerator Tween(float sure, Action<float> adim)
        {
            float t = 0f;
            while (t < sure)
            {
                if (this == null) yield break;
                t += Time.deltaTime;
                adim(Mathf.Clamp01(t / sure));
                yield return null;
            }
            if (this != null) adim(1f);
        }

        public void GeriIt(Vector3 dunyaYonu, float mesafe = 0.35f)
        {
            if (!isActiveAndEnabled) return;
            if (geriItCo != null) StopCoroutine(geriItCo);
            geriItCo = StartCoroutine(GeriItCo(dunyaYonu, mesafe));
        }

        IEnumerator GeriItCo(Vector3 dunyaYonu, float mesafe)
        {
            dunyaYonu.y = 0;
            var yerel = transform.InverseTransformDirection(dunyaYonu.normalized) * mesafe;
            yield return Tween(0.08f, k => { beden.localPosition = bedenTaban + yerel * k; beden.localRotation = Quaternion.Euler(-10f * k, 0, 0); });
            yield return Tween(0.25f, k => { beden.localPosition = bedenTaban + yerel * (1 - k); beden.localRotation = Quaternion.Euler(-10f * (1 - k), 0, 0); });
            geriItCo = null;
        }

        /// <summary>Vuruş parlaması (renk geçişi).</summary>
        public void Flas(Color renk, float sure = 0.22f, float guc = 0.85f)
        {
            if (!isActiveAndEnabled || malzemeler.Count == 0) return;
            if (flasCo != null) StopCoroutine(flasCo);
            flasCo = StartCoroutine(FlasCo(renk, sure, guc));
        }

        IEnumerator FlasCo(Color renk, float sure, float guc)
        {
            float t = 0f;
            while (t < sure)
            {
                t += Time.deltaTime;
                float k = guc * (1f - Mathf.Clamp01(t / sure));
                for (int i = 0; i < malzemeler.Count; i++)
                    if (malzemeler[i] != null) malzemeler[i].SetColor(renkOzellikleri[i], Color.Lerp(tabanRenkler[i], renk, k));
                yield return null;
            }
            for (int i = 0; i < malzemeler.Count; i++)
                if (malzemeler[i] != null) malzemeler[i].SetColor(renkOzellikleri[i], tabanRenkler[i]);
            flasCo = null;
        }

        // ---------- Ölüm / diriliş ----------

        public IEnumerator Olum()
        {
            if (olumBasladi) yield break;
            olumBasladi = true;
            Canli = false;
            kapsul.enabled = false;
            aktifHalka.SetActive(false);
            hedefHalka.SetActive(false);
            if (!Oynat(Gorunum.Klipler.Olum, false, 0.1f)) Oynat(Gorunum.Klipler.Uzgun, false, 0.15f);
            Flas(new Color(0.15f, 0.15f, 0.15f), 1.4f, 0.7f);
            yield return Tween(0.5f, k =>
            {
                float e = k * k;
                beden.localRotation = Quaternion.Euler(-82f * e, 0, 0);
                beden.localPosition = bedenTaban + Vector3.forward * -0.35f * e;
            });
            Efektler.Duman(Ayak + Vector3.up * 0.3f);
            yield return new WaitForSeconds(0.25f);
            yield return Tween(0.9f, k =>
            {
                beden.localPosition = bedenTaban + Vector3.forward * -0.35f + Vector3.down * 0.9f * k;
                beden.localScale = Vector3.one * Mathf.Lerp(1f, 0.6f, k);
            });
            if (this == null) yield break;
            Gorunur = false;
            model.gameObject.SetActive(false);
        }

        public IEnumerator Dirilis()
        {
            olumBasladi = false;
            Canli = true;
            Gorunur = true;
            kapsul.enabled = true;
            model.gameObject.SetActive(true);
            Efektler.KutsalIsik(Ayak, new Color(1f, 0.95f, 0.6f));
            yield return Tween(0.6f, k =>
            {
                beden.localRotation = Quaternion.Euler(-82f * (1 - k), 0, 0);
                beden.localPosition = bedenTaban + (Vector3.forward * -0.35f + Vector3.down * 0.9f) * (1 - k);
                beden.localScale = Vector3.one * Mathf.Lerp(0.6f, 1f, k);
            });
            if (this == null) yield break;
            beden.localRotation = Quaternion.identity;
            beden.localPosition = bedenTaban;
            beden.localScale = Vector3.one;
            Bekle();
        }

        // ---------- Halkalar ----------

        public void AktifYap(bool acik)
        {
            if (aktifHalka != null) aktifHalka.SetActive(acik && Canli);
        }

        public void HedefYap(bool acik, Color renk)
        {
            if (hedefHalka == null) return;
            hedefHalka.SetActive(acik);
            hedefHalkaRenk = renk;
            if (acik) kapsul.enabled = true; // ölü hedef (diriltme) de tıklanabilsin
            else if (!Canli) kapsul.enabled = false;
        }

        void Update()
        {
            if (aktifHalka != null && aktifHalka.activeSelf)
                aktifHalka.transform.Rotate(0f, 60f * Time.unscaledDeltaTime, 0f, Space.Self);
            if (hedefHalka != null && hedefHalka.activeSelf)
            {
                float n = 0.5f + 0.5f * Mathf.Sin(Time.unscaledTime * 6f);
                hedefHalka.transform.localScale = Vector3.one * (0.9f + 0.15f * n);
                Malzemeler.RenkVer(hedefHalkaMat, new Color(hedefHalkaRenk.r, hedefHalkaRenk.g, hedefHalkaRenk.b, 0.45f + 0.5f * n));
            }
        }

        public void OnPointerClick(PointerEventData eventData)
        {
            Tiklandi?.Invoke(Id);
        }

        void OnDestroy()
        {
            foreach (var m in malzemeler) if (m != null) Destroy(m);
        }
    }
}
