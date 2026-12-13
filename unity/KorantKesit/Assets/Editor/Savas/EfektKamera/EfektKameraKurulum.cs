// "Korant/Savaş sahnesine efekt ve kamerayı ekle": SavasDemo.unity'yi açar, EfektOynatici ve KameraYonetmeni nesnelerini kurar
// (Cinemachine varsa beyin + Genel/Odak/Zafer sanal kameraları + itki), SavasYonetmeni'nin efektKancasi/kameraKancasi alanlarını
// SerializedObject ile bağlar ve sahneyi kaydeder. Tekrar çalıştırmak güvenlidir (var olan nesneler güncellenir).
// Not: "Korant/Savaş sahnesini kur" sahneyi baştan yaratır; ondan sonra bu menü yeniden çalıştırılmalıdır.
using Korant.Savas.Araclar;
using Korant.Savas.Efekt;
using Korant.Savas.Kamera;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace Korant.Savas.EfektKamera.Editor
{
    public static class EfektKameraKurulum
    {
        const string EfektAdi = "EfektOynatici";
        const string KameraAdi = "KameraYonetmeni";

        [MenuItem("Korant/Savaş sahnesine efekt ve kamerayı ekle", priority = 44)]
        public static void Menu()
        {
            if (!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) return;
            Kur();
        }

        /// <summary>Toplu kip (-executeMethod Korant.Savas.EfektKamera.Editor.EfektKameraKurulum.Kur) için de.</summary>
        public static bool Kur()
        {
            var katalog = AssetDatabase.LoadAssetAtPath<EfektKatalogu>(EfektKataloguUretici.KatalogYolu);
            if (katalog == null) katalog = EfektKataloguUretici.Uret();
            if (katalog == null)
            {
                Debug.LogError("[EfektKamera] efekt katalogu üretilemedi; kurulum durdu.");
                return false;
            }
            string yol = SavasSahnesiKurulum.SahneYolu;
            if (AssetDatabase.LoadAssetAtPath<SceneAsset>(yol) == null)
            {
                Debug.Log("[EfektKamera] savaş sahnesi yok; önce 'Korant/Savaş sahnesini kur' çalıştırılıyor.");
                SavasSahnesiKurulum.Kur();
            }
            var sahne = EditorSceneManager.OpenScene(yol, OpenSceneMode.Single);

            var yonetmen = Object.FindFirstObjectByType<SavasYonetmeni>();
            if (yonetmen == null)
            {
                Debug.LogError($"[EfektKamera] {yol} içinde SavasYonetmeni yok. 'Korant/Savaş sahnesini kur' ile yeniden kurun.");
                return false;
            }
            var kamera = Camera.main;
            if (kamera == null) kamera = Object.FindFirstObjectByType<Camera>();
            if (kamera == null)
            {
                Debug.LogError($"[EfektKamera] {yol} içinde kamera yok.");
                return false;
            }
            var sabit = kamera.GetComponent<SabitKamera>();

            // Kamera
            var kameraYon = Bul<KameraYonetmeni>(KameraAdi);
            kameraYon.Ayarla(kamera, yonetmen, sabit);
#if KORANT_CINEMACHINE
            kameraYon.DuzenKur();                  // beyin (kamerada), CM Genel / Odak / Zafer, itki kaynağı ve dinleyiciler
            if (sabit != null) sabit.enabled = false;
            string kameraOzeti = "Cinemachine 3 (Genel/Odak/Zafer + Impulse)";
#else
            if (sabit != null) sabit.enabled = true;
            string kameraOzeti = "Cinemachine YOK → SabitKamera davranışı + en-boy FOV (Packages/manifest.json'da com.unity.cinemachine olmalı)";
#endif
            EditorUtility.SetDirty(kameraYon);

            // Efekt
            var efekt = Bul<EfektOynatici>(EfektAdi);
            efekt.transform.position = new Vector3(0f, 0f, 0.6f);   // savaş ortası (zafer gibi birimsiz efektler)
            efekt.Ayarla(katalog, kameraYon, efekt.transform);
            EditorUtility.SetDirty(efekt);

            // Kancalar
            var so = new SerializedObject(yonetmen);
            Ata(so, "efektKancasi", efekt);
            Ata(so, "kameraKancasi", kameraYon);
            so.ApplyModifiedPropertiesWithoutUndo();

            EditorSceneManager.MarkSceneDirty(sahne);
            if (!EditorSceneManager.SaveScene(sahne, yol))
            {
                Debug.LogError("[EfektKamera] sahne kaydedilemedi: " + yol);
                return false;
            }
            Debug.Log($"[EfektKamera] {yol}: EfektOynatici ({katalog.anahtarlar.Length} anahtar, {katalog.tanimlar.Length} tanım) ve KameraYonetmeni [{kameraOzeti}] bağlandı.");
            return true;
        }

        static T Bul<T>(string ad) where T : Component
        {
            var mevcut = Object.FindFirstObjectByType<T>(FindObjectsInactive.Include);
            if (mevcut != null) return mevcut;
            var go = GameObject.Find(ad);
            if (go == null) go = new GameObject(ad);
            var c = go.GetComponent<T>();   // editörde eksik bileşen "sahte null" döner: ?? kullanılmaz
            return c != null ? c : go.AddComponent<T>();
        }

        static void Ata(SerializedObject so, string alan, Object deger)
        {
            var p = so.FindProperty(alan);
            if (p == null)
            {
                Debug.LogError($"[EfektKamera] SavasYonetmeni.{alan} alanı bulunamadı (çekirdek değişmiş olabilir).");
                return;
            }
            p.objectReferenceValue = deger;
        }
    }
}
