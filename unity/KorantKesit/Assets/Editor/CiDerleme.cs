// CI (GameCI game-ci/unity-builder, .github/workflows/unity-motor.yml) için toplu kip (batchmode) derleme girişi:
//   -executeMethod Korant.SahneEditor.CiDerleme.Android  (unity-builder: buildMethod)
// Depoda sahne ve üretilen ayar varlıkları (.meta dahil) yok; Editor açılınca KesitKurulum / ProjeStandartlari delayCall ile
// kurar. Toplu kipte delayCall derlemeden önce çalışmayabilir, bu yüzden burada açıkça ve sırayla çağrılır.
// Çıktı yolu unity-builder'ın verdiği -customBuildPath. Hata → çıkış kodu 1.
using System;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;

namespace Korant.SahneEditor
{
    public static class CiDerleme
    {
        const string SahneYolu = "Assets/Scenes/Kesit.unity";

        public static void Android() => AndroidYerel();
        public static void AndroidYerel() => Derle(true);
        public static void AndroidKesit() => Derle(false);

        static void Derle(bool yerel)
        {
            try
            {
                if (EditorUserBuildSettings.activeBuildTarget != BuildTarget.Android &&
                    !EditorUserBuildSettings.SwitchActiveBuildTarget(BuildTargetGroup.Android, BuildTarget.Android))
                    throw new InvalidOperationException("Android hedefine geçilemedi. Android Build Support kurulumunu denetleyin.");
                ProjeStandartlari.Uygula();
                if (yerel)
                {
                    // İlk içe aktarımın gecikmeli örnek sahne kurulumuna bağımlı kalma.
                    KesitKurulum.AndroidAyarlari("Korant Online V51");
                    EditorUserBuildSettings.buildAppBundle = false;
                    EditorUserBuildSettings.exportAsGoogleAndroidProject = false;
                    YerelKurulum.Kur();
                    YerelKurulum.SavasKur();
                }
                else if (!File.Exists(SahneYolu)) KesitKurulum.MenudenKur();
                string acilis = yerel ? YerelKurulum.Yol : SahneYolu;
                var sahneler = yerel ? new[] { acilis, YerelKurulum.Savas } :
                    EditorBuildSettings.scenes.Where(s => s.enabled).Select(s => s.path).ToArray();
                if (sahneler.Length == 0 || sahneler[0] != acilis)
                    throw new InvalidDataException("Açılış sahnesi ilk sırada olmalı: " + acilis);
                foreach (var dosya in sahneler)
                    if (!File.Exists(dosya) || AssetDatabase.LoadAssetAtPath<SceneAsset>(dosya) == null)
                        throw new FileNotFoundException("Sahne kurulamadı: " + dosya);
                Debug.Log("[CI] Sahne sırası: " + string.Join(" → ", sahneler));
                var yol = Arguman("-customBuildPath") ?? (yerel ? "Derleme/Android/KorantYerel.apk" : "Derleme/Android/KorantKesit.apk");
                if (yerel && !string.Equals(Path.GetExtension(yol), ".apk", StringComparison.OrdinalIgnoreCase))
                    throw new InvalidDataException("Yerel Android çıktısı .apk olmalı.");
                Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(yol)));
                var rapor = BuildPipeline.BuildPlayer(new BuildPlayerOptions
                {
                    scenes = sahneler,
                    locationPathName = yol,
                    target = BuildTarget.Android,
                    targetGroup = BuildTargetGroup.Android,
                    options = BuildOptions.None,
                });
                var o = rapor.summary;
                Debug.Log($"[CI] Android derleme: {o.result}, {o.totalSize / (1024 * 1024)} MB, {o.totalTime}, {o.totalErrors} hata → {yol}");
                if (o.result != BuildResult.Succeeded || o.totalErrors != 0)
                    throw new InvalidOperationException("Android derlemesi başarısız.");
                if (yerel)
                {
                    var karma = AndroidPaket.Dogrula(yol, Application.streamingAssetsPath);
                    Debug.Log("[CI] Yerel APK · ARM64 IL2CPP · SHA-256 " + karma);
                }
            }
            catch (Exception e)
            {
                Debug.LogException(e);
                EditorApplication.Exit(1);
            }
        }

        static string Arguman(string ad)
        {
            var a = Environment.GetCommandLineArgs();
            for (int i = 0; i < a.Length - 1; i++) if (a[i] == ad) return a[i + 1];
            return null;
        }
    }
}
