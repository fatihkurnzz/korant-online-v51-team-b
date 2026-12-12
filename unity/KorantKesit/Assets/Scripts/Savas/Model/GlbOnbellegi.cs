// glTFast ile çalışma anında .glb: her dosya BİR kez indirilip çözülür, her birim için yeniden örneklenir (yalnız yüklemede).
// Animasyonlar Legacy (çalışma anında Mecanim klibi üretilemez): örnek köküne Animation bileşeni eklenir.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Threading.Tasks;
using GLTFast;
using UnityEngine;

namespace Korant.Savas
{
    public sealed class GlbOnbellegi : IDisposable
    {
        readonly Dictionary<string, GltfImport> _yuklu = new Dictionary<string, GltfImport>(StringComparer.Ordinal);
        readonly Dictionary<string, string> _hatalar = new Dictionary<string, string>(StringComparer.Ordinal);

        public bool Yuklu(string adres) => adres != null && _yuklu.ContainsKey(adres);

        public string Hata(string adres) => adres != null && _hatalar.TryGetValue(adres, out var h) ? h : null;

        public IEnumerator Yukle(string adres)
        {
            if (string.IsNullOrEmpty(adres) || _yuklu.ContainsKey(adres) || _hatalar.ContainsKey(adres)) yield break;
            var ind = new IndirmeSonucu();
            yield return AkisYukleyici.Indir(adres, ind, false);
            if (!ind.Tamam || ind.Bayt == null || ind.Bayt.Length == 0)
            {
                _hatalar[adres] = ind.Hata ?? (adres + ": boş dosya");
                Debug.LogWarning("[Savas] model indirilemedi: " + _hatalar[adres]);
                yield break;
            }
            var gltf = new GltfImport();
            var ayar = new ImportSettings { AnimationMethod = AnimationMethod.Legacy };
            Task<bool> t;
            try { t = gltf.LoadGltfBinary(ind.Bayt, (Uri)null, ayar); }
            catch (Exception e) { _hatalar[adres] = e.Message; gltf.Dispose(); yield break; }
            while (!t.IsCompleted) yield return null;
            if (t.IsFaulted || !t.Result)
            {
                _hatalar[adres] = t.IsFaulted ? t.Exception?.GetBaseException().Message : "glTF çözülemedi";
                Debug.LogWarning("[Savas] glTF yüklenemedi: " + adres + " " + _hatalar[adres]);
                gltf.Dispose();
                yield break;
            }
            _yuklu[adres] = gltf;
        }

        /// <summary>Yüklü modeli ebeveyn altına örnekler; sonuc[0] başarı.</summary>
        public IEnumerator Ornekle(string adres, Transform ebeveyn, bool[] sonuc)
        {
            sonuc[0] = false;
            if (adres == null || !_yuklu.TryGetValue(adres, out var gltf)) yield break;
            Task<bool> t;
            try { t = gltf.InstantiateMainSceneAsync(ebeveyn); }
            catch (Exception e) { Debug.LogWarning("[Savas] örnekleme hatası: " + e.Message); yield break; }
            while (!t.IsCompleted) yield return null;
            sonuc[0] = !t.IsFaulted && t.Result;
        }

        public void Dispose()
        {
            foreach (var g in _yuklu.Values) g.Dispose();
            _yuklu.Clear();
        }
    }
}
