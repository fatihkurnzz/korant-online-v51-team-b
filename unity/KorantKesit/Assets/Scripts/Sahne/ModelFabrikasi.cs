// glTFast ile çalışma anında .glb yükleme: her dosya BİR kez yüklenir, her birim için yeniden örneklenir.
// Animasyonlar Legacy: glTFast örnek köküne bir `Animation` bileşeni ekler, klipler adla oynatılır.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Threading.Tasks;
using GLTFast;
using UnityEngine;

namespace Korant.Sahne
{
    public sealed class ModelFabrikasi
    {
        readonly Dictionary<string, GltfImport> yuklu = new Dictionary<string, GltfImport>();
        readonly Dictionary<string, string> hatalar = new Dictionary<string, string>();

        public bool Yuklu(string model) => yuklu.ContainsKey(model);
        public string Hata(string model) { string h; return hatalar.TryGetValue(model, out h) ? h : null; }

        public IEnumerator Yukle(string model)
        {
            if (yuklu.ContainsKey(model) || hatalar.ContainsKey(model)) yield break;
            var ind = new IndirmeSonucu();
            yield return Yukleyici.Indir(model, ind, false);
            if (!ind.Tamam || ind.Bayt == null || ind.Bayt.Length == 0)
            {
                hatalar[model] = ind.Hata ?? (model + ": boş dosya");
                KesitVeri.Uyari("Model indirilemedi: " + hatalar[model]);
                yield break;
            }

            var gltf = new GltfImport();
            var ayar = new ImportSettings { AnimationMethod = AnimationMethod.Legacy };
            Task<bool> t;
            try { t = gltf.LoadGltfBinary(ind.Bayt, (Uri)null, ayar); } // GLB kendi içinde; Android jar: URL'si Uri'ye çevrilmesin
            catch (Exception e) { hatalar[model] = e.Message; KesitVeri.Uyari("glTF yükleme hatası: " + e); yield break; }
            while (!t.IsCompleted) yield return null;
            if (t.IsFaulted || !t.Result)
            {
                hatalar[model] = t.IsFaulted ? t.Exception?.GetBaseException().Message : "glTF yüklenemedi";
                KesitVeri.Uyari("glTF yüklenemedi: " + model + " " + hatalar[model]);
                yield break;
            }
            yuklu[model] = gltf;
        }

        /// <summary>Modeli `ebeveyn` altına örnekler. Başarısızsa ya da model yüklü değilse yedek kapsül oluşturur.</summary>
        public IEnumerator Ornekle(string model, Transform ebeveyn, Action<bool> bitti)
        {
            GltfImport gltf;
            if (!yuklu.TryGetValue(model, out gltf))
            {
                YedekGovde(ebeveyn);
                bitti?.Invoke(false);
                yield break;
            }
            Task<bool> t;
            try { t = gltf.InstantiateMainSceneAsync(ebeveyn); }
            catch (Exception e) { KesitVeri.Uyari("Örnekleme hatası: " + e); YedekGovde(ebeveyn); bitti?.Invoke(false); yield break; }
            while (!t.IsCompleted) yield return null;
            if (t.IsFaulted || !t.Result)
            {
                KesitVeri.Uyari("Örnekleme başarısız: " + model);
                YedekGovde(ebeveyn);
                bitti?.Invoke(false);
                yield break;
            }
            bitti?.Invoke(true);
        }

        /// <summary>Model yoksa basit kapsül + baş (yine renklendirilebilir).</summary>
        public static void YedekGovde(Transform ebeveyn)
        {
            var govde = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            UnityEngine.Object.Destroy(govde.GetComponent<Collider>());
            govde.name = "YedekGovde";
            govde.transform.SetParent(ebeveyn, false);
            govde.transform.localPosition = new Vector3(0, 0.9f, 0);
            govde.transform.localScale = new Vector3(0.7f, 0.9f, 0.7f);
            var bas = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            UnityEngine.Object.Destroy(bas.GetComponent<Collider>());
            bas.name = "YedekBas";
            bas.transform.SetParent(ebeveyn, false);
            bas.transform.localPosition = new Vector3(0, 1.95f, 0.05f);
            bas.transform.localScale = Vector3.one * 0.38f;
            var mat = Malzemeler.Opak(Color.white);
            govde.GetComponent<Renderer>().sharedMaterial = mat;
            bas.GetComponent<Renderer>().sharedMaterial = mat;
        }
    }
}
