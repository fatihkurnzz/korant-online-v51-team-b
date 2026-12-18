// Menü: Korant > Kesit sahnesini kur
// Assets/Scenes/Kesit.unity'yi (tek GameObject + KesitYonetici) oluşturur, Build Settings'e ekler, Player/Android ayarlarını yapar,
// çalışma anında Shader.Find ile kullanılan shader'ları derlemeye dahil eder. Örnek sadece menüden kurulur. Boş projede varsayılan akış Yerel sahnesidir.
// URP, kalite kademeleri ve grafik API'leri: ProjeStandartlari.cs (Korant > Proje standartlarını uygula).
using System;
using System.IO;
using System.Linq;
using Korant.Sahne;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace Korant.SahneEditor
{
    [InitializeOnLoad]
    public static class KesitKurulum
    {
        const string SahneYolu = "Assets/Scenes/Kesit.unity";
        const string OtoAnahtar = "Korant.KesitKurulum.OtoDenendi";

        static KesitKurulum()
        {
            EditorApplication.delayCall += OtoKur;
        }

        static void OtoKur()
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode) return;
            if (Application.isBatchMode || File.Exists(YerelKurulum.Yol) || !File.Exists("Assets/_Korant/Karakter/krallar.json")) return;
            // Açık çalışmalar ya da özel bir başlangıç sahnesi otomatik olarak değiştirilmez.
            var acik = UnityEngine.SceneManagement.SceneManager.GetActiveScene();
            if (acik.isDirty || !string.IsNullOrEmpty(acik.path) || UnityEngine.SceneManagement.SceneManager.sceneCount != 1) return;
            if (SessionState.GetBool(OtoAnahtar, false)) return;
            if (EditorApplication.isCompiling || EditorApplication.isUpdating)
            {
                EditorApplication.delayCall += OtoKur;
                return;
            }
            SessionState.SetBool(OtoAnahtar, true);
            try { YerelKurulum.KurulumuBaslat(); }
            catch (Exception e) { Debug.LogException(e); }
        }

        [MenuItem("Korant/Kesit sahnesini kur")]
        public static void MenudenKur() => Kur(true);

        static void Kur(bool kullaniciyaSor)
        {
            if (kullaniciyaSor && !EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) return;

            Directory.CreateDirectory("Assets/Scenes");
            var sahne = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            new GameObject("KesitYonetici").AddComponent<KesitYonetici>();
            if (!EditorSceneManager.SaveScene(sahne, SahneYolu))
            {
                Debug.LogError("[Kesit] Sahne kaydedilemedi: " + SahneYolu);
                return;
            }

            var sahneler = EditorBuildSettings.scenes.Where(s => s.path != SahneYolu).ToList();
            sahneler.Insert(0, new EditorBuildSettingsScene(SahneYolu, true));
            EditorBuildSettings.scenes = sahneler.ToArray();

            AndroidAyarlari("Korant Kesit");
            ShaderlariEkle();
            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            Debug.Log("[Kesit] Sahne kuruldu: " + SahneYolu + " · Play'e basabilirsiniz.");
        }

        internal static void AndroidAyarlari(string ad)
        {
            PlayerSettings.companyName = "Korant";
            PlayerSettings.productName = ad;

            // Yalnız yatay
            PlayerSettings.defaultInterfaceOrientation = UIOrientation.AutoRotation;
            PlayerSettings.allowedAutorotateToPortrait = false;
            PlayerSettings.allowedAutorotateToPortraitUpsideDown = false;
            PlayerSettings.allowedAutorotateToLandscapeLeft = true;
            PlayerSettings.allowedAutorotateToLandscapeRight = true;

            // Android: API 24+, IL2CPP, ARM64, Minimal kırpma (Jint yansıma kullanır; ayrıca Assets/link.xml)
            PlayerSettings.SetApplicationIdentifier(NamedBuildTarget.Android, "com.korant.kesit");
            PlayerSettings.Android.minSdkVersion = (AndroidSdkVersions)24;
            PlayerSettings.SetScriptingBackend(NamedBuildTarget.Android, ScriptingImplementation.IL2CPP);
            PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64;
            PlayerSettings.SetManagedStrippingLevel(NamedBuildTarget.Android, ManagedStrippingLevel.Minimal);
            PlayerSettings.SetManagedStrippingLevel(NamedBuildTarget.Standalone, ManagedStrippingLevel.Minimal);
        }

        /// <summary>Çalışma anında Shader.Find ile bulunan shader'lar derlemede atılmasın
        /// (URP/Built-in ayrımı ve gerekçe ProjeStandartlari.ShaderleriDahilEt'te).</summary>
        static void ShaderlariEkle() => ProjeStandartlari.ShaderleriDahilEt();
    }
}
