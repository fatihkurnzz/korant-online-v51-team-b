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

        public static void Android()
        {
            try
            {
                if (EditorUserBuildSettings.activeBuildTarget != BuildTarget.Android)
                    EditorUserBuildSettings.SwitchActiveBuildTarget(BuildTargetGroup.Android, BuildTarget.Android);
                ProjeStandartlari.Uygula();
                if (!File.Exists(SahneYolu)) KesitKurulum.MenudenKur(); // toplu kipte kaydetme sorusu sorulmaz
                if (!File.Exists(SahneYolu)) throw new Exception("sahne kurulamadı: " + SahneYolu);

                var sahneler = EditorBuildSettings.scenes.Where(s => s.enabled).Select(s => s.path).ToArray();
                var yol = Arguman("-customBuildPath") ?? "Derleme/Android/KorantKesit.apk";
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
