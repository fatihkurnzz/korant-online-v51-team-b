// Menü: Korant > Kesit sahnesini kur
// Assets/Scenes/Kesit.unity'yi (tek GameObject + KesitYonetici) oluşturur, Build Settings'e ekler, Player/Android ayarlarını yapar,
// çalışma anında Shader.Find ile kullanılan shader'ları derlemeye dahil eder. Sahne yoksa proje açılışında bir kez kendiliğinden çalışır.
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
            if (File.Exists(SahneYolu)) return;
            if (SessionState.GetBool(OtoAnahtar, false)) return;
            if (EditorApplication.isCompiling || EditorApplication.isUpdating)
            {
                EditorApplication.delayCall += OtoKur;
                return;
            }
            SessionState.SetBool(OtoAnahtar, true);
            try { Kur(false); }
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
            GirdiAyari();
        }

        /// <summary>Kesit eski Input Manager'ı (StandaloneInputModule) kullanır. Input System paketi yokken
        /// "yalnız yeni" seçiliyse "ikisi de" yapar (Editor yeniden başlatma ister).</summary>
        static void GirdiAyari()
        {
            bool yeniPaketVar = Type.GetType("UnityEngine.InputSystem.InputSystem, Unity.InputSystem") != null;
            try
            {
                var ps = Unsupported.GetSerializedAssetInterfaceSingleton("PlayerSettings");
                if (ps == null) return;
                var so = new SerializedObject(ps);
                var p = so.FindProperty("activeInputHandler");
                if (p == null || p.intValue != 1) return;
                p.intValue = yeniPaketVar ? 2 : 0;
                so.ApplyModifiedProperties();
                Debug.LogWarning("[Kesit] Active Input Handling eski girdiye uygun hale getirildi; Editor'ü yeniden başlatın.");
            }
            catch (Exception e) { Debug.LogWarning("[Kesit] Girdi ayarı değiştirilemedi: " + e.Message); }
        }

        /// <summary>Çalışma anında Shader.Find ile bulunan shader'lar derlemede atılmasın
        /// (URP/Built-in ayrımı ve gerekçe ProjeStandartlari.ShaderleriDahilEt'te).</summary>
        static void ShaderlariEkle() => ProjeStandartlari.ShaderleriDahilEt();
    }
}
