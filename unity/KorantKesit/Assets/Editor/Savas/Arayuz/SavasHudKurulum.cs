// "Korant/Savaş sahnesine HUD'u ekle": SavasDemo.unity'yi açar, SavasHUD prefab'ını kurar, SavasYonetmeni.arayuzKancasi'na
// SerializedObject ile atar, EventSystem yoksa ekler, sahneyi kaydeder. Yeniden çalıştırılabilir (eski HUD kaldırılır).
// Çekirdek dosyalarına (SavasSahnesiKurulum, SavasYonetmeni) dokunmaz; sahne yoksa SavasSahnesiKurulum.Kur() çağrılır.
// Not: SavasSahnesiKurulum demo kipini açık kurar (demoKipi = true): motor oto seçer, BeceriSecimiIste çağrılmaz. HUD'dan
// beceri/hedef seçmek için SavasYonetmeni'nde "Demo Kipi" kapatılmalı — burada değiştirilmez, günlüğe yazılır.
// Not: Unity Editor'da çalıştırılarak doğrulanmadı; yalnız derleme kontrolünden geçti.
using System.IO;
using Korant.Savas.Araclar;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using Object = UnityEngine.Object;

namespace Korant.Savas.Arayuz.Araclar
{
    public static class SavasHudKurulum
    {
        [MenuItem("Korant/Savaş sahnesine HUD'u ekle", priority = 44)]
        public static void Menu()
        {
            if (!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) return;
            Ekle();
        }

        /// <summary>Komut satırı: -executeMethod Korant.Savas.Arayuz.Araclar.SavasHudKurulum.KomutSatiri</summary>
        public static void KomutSatiri() => EditorApplication.Exit(Ekle() ? 0 : 1);

        public static bool Ekle()
        {
            var prefab = AssetDatabase.LoadAssetAtPath<GameObject>(SavasHudYollari.HudPrefabYolu);
            // Önceden üretilen HUD'da eylem veya beceri bilgisi eksik olabilir.
            bool Hazir(GameObject nesne) => nesne!=null &&
                nesne.GetComponentInChildren<KontrolGorunumu>(true) is KontrolGorunumu kontrol && kontrol.BirincilHazir &&
                nesne.GetComponentInChildren<BasUstuGostergesi>(true) is BasUstuGostergesi cubuk && cubuk.EtkiHazir &&
                nesne.GetComponentInChildren<BilgiSatiriGorunumu>(true) is BilgiSatiriGorunumu bilgi && bilgi.AyrintiHazir;
            if (!Hazir(prefab))
            {
                if (!SavasHudUretici.Uret()) return false;
                prefab = AssetDatabase.LoadAssetAtPath<GameObject>(SavasHudYollari.HudPrefabYolu);
                if (!Hazir(prefab))
                {
                    Debug.LogError("[SavasHud] Savaş arayüzü veya eylem, beceri ve etki bağlantıları eksik. " + SavasHudYollari.HudPrefabYolu);
                    return false;
                }
            }

            var tamYol = Path.Combine(Path.GetDirectoryName(Application.dataPath) ?? "", SavasSahnesiKurulum.SahneYolu);
            if (!File.Exists(tamYol))
            {
                Debug.Log("[SavasHud] sahne yok, kuruluyor: " + SavasSahnesiKurulum.SahneYolu);
                SavasSahnesiKurulum.Kur();
            }

            var sahne = EditorSceneManager.OpenScene(SavasSahnesiKurulum.SahneYolu, OpenSceneMode.Single);
            foreach (var eski in Object.FindObjectsByType<SavasArayuzu>(FindObjectsInactive.Include, FindObjectsSortMode.None))
                Object.DestroyImmediate(eski.gameObject);

            var yonetmen = Object.FindAnyObjectByType<SavasYonetmeni>(FindObjectsInactive.Include);
            if (yonetmen == null)
            {
                Debug.LogError("[SavasHud] sahnede SavasYonetmeni yok: " + SavasSahnesiKurulum.SahneYolu);
                return false;
            }

            var go = (GameObject)PrefabUtility.InstantiatePrefab(prefab, (Transform)null);
            var hud = go.GetComponent<SavasArayuzu>();
            var kamera = Camera.main != null ? Camera.main : Object.FindAnyObjectByType<Camera>();
            var so = new SerializedObject(hud);
            so.FindProperty("_yonetmen").objectReferenceValue = yonetmen;
            so.FindProperty("_kamera").objectReferenceValue = kamera;
            so.ApplyModifiedPropertiesWithoutUndo();

            var ys = new SerializedObject(yonetmen);
            var kanca = ys.FindProperty("arayuzKancasi");
            if (kanca == null)
            {
                Debug.LogError("[SavasHud] SavasYonetmeni.arayuzKancasi alanı bulunamadı (çekirdek sözleşmesi değişmiş?)");
                return false;
            }

            kanca.objectReferenceValue = hud;
            ys.ApplyModifiedPropertiesWithoutUndo();
            var demo = ys.FindProperty("demoKipi");
            if (demo != null && demo.boolValue)
                Debug.Log("[SavasHud] SavasYonetmeni demo kipinde: motor oto seçer, HUD beceri seçimi istenmez. Oyuncu seçimi için " +
                          "Inspector'da SavasYonetmeni > Demo Kipi'ni kapatın (bu araç çekirdek ayarını değiştirmez).");

            OlaySistemi.Garanti(null);
            EditorSceneManager.MarkSceneDirty(sahne);
            if (!EditorSceneManager.SaveScene(sahne))
            {
                Debug.LogError("[SavasHud] sahne kaydedilemedi: " + SavasSahnesiKurulum.SahneYolu);
                return false;
            }

            Debug.Log($"[SavasHud] HUD eklendi: {SavasSahnesiKurulum.SahneYolu} (kanca: SavasYonetmeni.arayuzKancasi → {hud.name}, kamera: {(kamera != null ? kamera.name : "yok → Camera.main")})");
            return true;
        }
    }
}
