// Menü: Korant > Savaş sahnesini kur
// Assets/_Korant/Savas/Sahneler/SavasDemo.unity'yi kurar: URP arena (SavasArenasi), ışıklar, sabit yan kamera (SabitKamera = boş kamera
// kancasının varsayılanı), SavasYonetmeni (demo kipi: StreamingAssets/kesit/kurulum.json + motorun oto seçimi, bitince yeni tohumla
// tekrar). Varlıklar yoksa önce SavasVarlikUretici çalışır. Eski prototipe (Sahne/, Assets/Scenes/Kesit.unity) ve Build Settings'e
// DOKUNMAZ; sahne Play ile editörde çalışır, derlemeye eklemek kullanıcının kararıdır.
using System;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using Object = UnityEngine.Object;

namespace Korant.Savas.Araclar
{
    public static class SavasSahnesiKurulum
    {
        public const string SahneKlasoru = SavasVarlikUretici.Kok + "/Sahneler";
        public const string SahneYolu = SahneKlasoru + "/SavasDemo.unity";

        // Eski prototipin KesitBaslatici'sı (AfterSceneLoad) sahnede KesitYonetici yoksa HER sahneye bir tane kurar. Savaş sahnesine
        // devre dışı bir KesitYonetici konur: bulunur, kurulmaz; devre dışı olduğundan Start'ı (kendi kamerası/ışıkları) çalışmaz.
        // Tip Assembly-CSharp'ta olduğundan asmdef'li bu derlemeden yansımayla bulunur.
        const string EskiYoneticiTipi = "Korant.Sahne.KesitYonetici, Assembly-CSharp";

        [MenuItem("Korant/Savaş sahnesini kur", priority = 42)]
        public static void MenudenKur()
        {
            if (!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) return;
            Kur();
        }

        public static Scene Kur()
        {
            SavasVarlikUretici.Uret(false, out _, out _);
            SavasVarlikUretici.Klasor(SahneKlasoru);

            var sahne = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            // Single ile sahne değişince Unity eski sahnenin kullanmadığı varlıkları boşaltabilir.
            var ayarlar = AssetDatabase.LoadAssetAtPath<SavasAyarlari>(SavasVarlikUretici.AyarlarYolu);
            var harita = AssetDatabase.LoadAssetAtPath<SinifGorselHaritasi>(SavasVarlikUretici.HaritaYolu);
            if (!ayarlar || !harita)
                throw new InvalidOperationException("Savaş ayarları veya sınıf görselleri yüklenemedi.");

            var arena = new GameObject("SavasArenasi").AddComponent<SavasArenasi>();
            Ata(arena, "ayarlar", ayarlar);

            var kameraGo = new GameObject("Kamera") { tag = "MainCamera" };
            // Dizilim: A tarafı -X, B tarafı +X, sıra derinliği Z; oyuncunun arkasından yaklaşık 32° aşağı bak.
            kameraGo.transform.position = new Vector3(-10.5f, 8.6f, -6f);
            kameraGo.transform.LookAt(new Vector3(0f, 1.1f, 0f));
            var kamera = kameraGo.AddComponent<Camera>();
            kamera.fieldOfView = 40f;
            kamera.nearClipPlane = 0.3f;
            kamera.farClipPlane = 80f;
            kamera.clearFlags = CameraClearFlags.SolidColor;
            kamera.backgroundColor = new Color(0.075f, 0.065f, 0.07f);
            kameraGo.AddComponent<AudioListener>();
            var sabit = kameraGo.AddComponent<SabitKamera>();

            var yonetmenGo = new GameObject("SavasYonetmeni");
            var yonetmen = yonetmenGo.AddComponent<SavasYonetmeni>();
            var birimKoku = new GameObject("Birimler").transform;
            birimKoku.SetParent(yonetmenGo.transform, false);
            var so = new SerializedObject(yonetmen);
            Nesne(so, "ayarlar", ayarlar);
            Nesne(so, "harita", harita);
            Nesne(so, "kameraKancasi", sabit);
            Nesne(so, "birimKoku", birimKoku);
            Mantik(so, "demoKipi", true);
            Mantik(so, "otomatikBasla", true);
            Sayi(so, "demoTekrarSuresi", 4f);
            Sayi(so, "baslangicHizi", 1f);
            so.ApplyModifiedPropertiesWithoutUndo();

            EskiPrototipiKilitle();

            if (!EditorSceneManager.SaveScene(sahne, SahneYolu))
            {
                Debug.LogError("[Savas] sahne kaydedilemedi: " + SahneYolu);
                return sahne;
            }
            Debug.Log("[Savas] sahne kuruldu: " + SahneYolu + " · Play: demo savaş (kesit/kurulum.json, oto seçim). Build Settings'e eklenmedi.");
            return sahne;
        }

        static void EskiPrototipiKilitle()
        {
            var tip = Type.GetType(EskiYoneticiTipi);
            if (tip == null) return; // prototip projeden çıkarılmışsa kilide gerek yok
            var go = new GameObject("KesitKilidi (eski prototip kurulmasın)");
            var b = go.AddComponent(tip) as Behaviour;
            if (b != null) b.enabled = false;
        }

        static void Ata(Object hedef, string alan, Object deger)
        {
            var so = new SerializedObject(hedef);
            Nesne(so, alan, deger);
            so.ApplyModifiedPropertiesWithoutUndo();
        }

        static void Nesne(SerializedObject so, string alan, Object deger)
        {
            var p = so.FindProperty(alan);
            if (p == null) { Debug.LogError("[Savas] alan yok: " + so.targetObject.GetType().Name + "." + alan); return; }
            p.objectReferenceValue = deger;
        }

        static void Mantik(SerializedObject so, string alan, bool deger)
        {
            var p = so.FindProperty(alan);
            if (p == null) { Debug.LogError("[Savas] alan yok: " + so.targetObject.GetType().Name + "." + alan); return; }
            p.boolValue = deger;
        }

        static void Sayi(SerializedObject so, string alan, float deger)
        {
            var p = so.FindProperty(alan);
            if (p == null) { Debug.LogError("[Savas] alan yok: " + so.targetObject.GetType().Name + "." + alan); return; }
            p.floatValue = deger;
        }
    }
}
