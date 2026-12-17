// CI (GameCI game-ci/unity-builder, .github/workflows/unity-motor.yml) için toplu kip (batchmode) derleme girişi:
//   -executeMethod Korant.SahneEditor.CiDerleme.Android  (unity-builder: buildMethod)
// Depoda sahne ve üretilen ayar varlıkları (.meta dahil) yok; Editor açılınca KesitKurulum / ProjeStandartlari delayCall ile
// kurar. Toplu kipte delayCall derlemeden önce çalışmayabilir, bu yüzden burada açıkça ve sırayla çağrılır.
// Çıktı yolu unity-builder'ın verdiği -customBuildPath (yoksa Derleme/Android/KorantKesit.apk). Hata → çıkış kodu 1.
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

        public static void Android() => Derle(false);
        public static void AndroidYerel() => Derle(true);

        static void Derle(bool yerel)
        {
            try
            {
                if (EditorUserBuildSettings.activeBuildTarget != BuildTarget.Android)
                    EditorUserBuildSettings.SwitchActiveBuildTarget(BuildTargetGroup.Android, BuildTarget.Android);
                ProjeStandartlari.Uygula();
                if (yerel)
                {
                    PlayerSettings.defaultInterfaceOrientation = UIOrientation.AutoRotation;
                    PlayerSettings.allowedAutorotateToPortrait = false;
                    PlayerSettings.allowedAutorotateToPortraitUpsideDown = false;
                    PlayerSettings.allowedAutorotateToLandscapeLeft = true;
                    PlayerSettings.allowedAutorotateToLandscapeRight = true;
                    YerelKurulum.Kur();
                    YerelKurulum.SavasKur();
                }
                else if (!File.Exists(SahneYolu)) KesitKurulum.MenudenKur();
                string acilis = yerel ? YerelKurulum.Yol : SahneYolu;
                if (!File.Exists(acilis)) throw new Exception("Sahne kurulamadı: " + acilis);
                var sahneler = yerel ? new[] { acilis, YerelKurulum.Savas } :
                    EditorBuildSettings.scenes.Where(s => s.enabled).Select(s => s.path).ToArray();
                var yol = Arguman("-customBuildPath") ?? (yerel ? "Derleme/Android/KorantYerel.apk" : "Derleme/Android/KorantKesit.apk");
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
                if (o.result != BuildResult.Succeeded) EditorApplication.Exit(1);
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
