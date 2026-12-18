using System;
using System.Linq;
using UnityEditor;
using UnityEngine;
using static Korant.Savas.Araclar.SavasVarlikUretici;

namespace Korant.Savas.Araclar
{
    public static class BandikutKur
    {
        internal const string Id = "small_bandicoot";
        const string Dizin = "Assets/_Korant/Savas/Bandikut/";
        const string Model = Dizin + "BandikutMobil.fbx";
        const string Prefab = Dizin + "KucukBandikut.prefab";

        internal static bool EskiKayit(SinifGorselHaritasi.Kayit k)
        {
            var t = k.Tanim;
            return k.Anahtar == SinifGorselHaritasi.OnekMob + Id && t && !t.Prefab &&
                string.IsNullOrEmpty(t.ModelAdresi) && !t.AnimatorKontrolcusu &&
                AssetDatabase.GetAssetPath(t) == KarakterKlasoru + "/Canavar_quad.asset" &&
                AssetDatabase.GetAssetPath(t.AnimasyonSeti) == AnimasyonKlasoru + "/AnimasyonSeti_YerTutucu.asset";
        }

        static void IceAktar()
        {
            var m = AssetImporter.GetAtPath(Model) as ModelImporter;
            if (!m) throw new InvalidOperationException("Bandikut FBX bulunamadı.");
            if (!m.importAnimation || m.animationType != ModelImporterAnimationType.Generic ||
                m.avatarSetup != ModelImporterAvatarSetup.CreateFromThisModel || m.optimizeGameObjects ||
                m.animationCompression != ModelImporterAnimationCompression.Off)
            {
                m.importAnimation = true;
                m.animationType = ModelImporterAnimationType.Generic;
                m.avatarSetup = ModelImporterAvatarSetup.CreateFromThisModel;
                m.optimizeGameObjects = false;
                m.animationCompression = ModelImporterAnimationCompression.Off;
                m.SaveAndReimport();
                m = (ModelImporter)AssetImporter.GetAtPath(Model);
            }
            var klipler = m.defaultClipAnimations;
            if (klipler.Length != AnimasyonAdlari.Sayi)
                throw new InvalidOperationException("Bandikut için on hareket bekleniyor.");
            foreach (var k in klipler)
            {
                // Blender FBX eylem adının önüne iskelet adını ekleyebilir.
                string ad = k.takeName.Split('|').Last();
                if (!AnimasyonAdlari.Coz(ad, out var tur)) throw new InvalidOperationException("Bilinmeyen hareket " + ad);
                k.name = AnimasyonAdlari.Ad(tur);
                k.loopTime = AnimasyonAdlari.Dongulu(tur);
            }
            var eski = m.clipAnimations;
            if (eski.Length == klipler.Length && eski.Zip(klipler, (a,b) => a.name == b.name &&
                a.takeName == b.takeName && a.loopTime == b.loopTime && a.firstFrame == b.firstFrame &&
                a.lastFrame == b.lastFrame).All(x => x)) return;
            m.clipAnimations = klipler;
            m.SaveAndReimport();
        }

        static AnimasyonSeti Hareketler()
        {
            var klipler = AssetDatabase.LoadAllAssetsAtPath(Model).OfType<AnimationClip>().ToArray();
            var set = ScriptableObject.CreateInstance<AnimasyonSeti>();
            for (int i = 0; i < AnimasyonAdlari.Sayi; i++)
            {
                var tur = (AnimasyonAdi)i;
                string ad = AnimasyonAdlari.Ad(tur);
                var klip = klipler.SingleOrDefault(k => k.name == ad);
                var zaman = YerTutucuSureleri.Al(tur);
                if (!klip || klip.empty || klip.legacy || klip.isLooping != AnimasyonAdlari.Dongulu(tur) ||
                    Mathf.Abs(klip.length - zaman.Sure) > 0.002f)
                    throw new InvalidOperationException("Bandikut hareketi veya süresi geçersiz " + ad);
                set.Ata(tur, klip, null, zaman.VurusAni, zaman.Sure);
            }
            return set;
        }

        static GameObject Govde()
        {
            var kaynak = AssetDatabase.LoadAssetAtPath<GameObject>(Model);
            var kok = new GameObject("KucukBandikut");
            try
            {
                var model = UnityEngine.Object.Instantiate(kaynak, kok.transform, false);
                var deri = model.GetComponentsInChildren<SkinnedMeshRenderer>(true).Single();
                var animator = model.GetComponent<Animator>();
                if (!animator || !animator.avatar || !animator.avatar.isValid || deri.bones.Length != 20 ||
                    deri.sharedMesh.subMeshCount != 1 || deri.sharedMesh.GetIndexCount(0) != 15596 * 3)
                    throw new InvalidOperationException("Bandikut iskeleti veya ağı değişmiş.");
                animator.applyRootMotion = false;
                Vector3 Nokta(string ad) => deri.bones.Single(x => x.name == ad).position;
                var ileri = Vector3.ProjectOnPlane(Nokta("Jaw") - Nokta("Spine"), Vector3.up);
                if (ileri.sqrMagnitude < 0.001f) throw new InvalidOperationException("Bandikut yönü belirlenemedi.");
                model.transform.rotation = Quaternion.FromToRotation(ileri.normalized, Vector3.forward) * model.transform.rotation;
                const string yol = Dizin + "Bandikut.mat";
                var mat = AssetDatabase.LoadAssetAtPath<Material>(yol);
                if (!mat)
                {
                    var veri = AssetDatabase.LoadAssetAtPath<TextAsset>(Dizin + "BandikutPalet.json");
                    if (!veri) throw new InvalidOperationException("Bandikut paleti yok.");
                    mat = KorBaltaKur.PaletOlustur(veri, "Bandikut", yol);
                }
                deri.sharedMaterial = mat;
                var sonuc = PrefabUtility.SaveAsPrefabAsset(kok, Prefab, out bool ok);
                if (!ok || !sonuc) throw new InvalidOperationException("Bandikut prefabı oluşturulamadı.");
                return sonuc;
            }
            finally { UnityEngine.Object.DestroyImmediate(kok); }
        }

        [MenuItem("Korant/Savaş/Bandikut bağlantılarını doğrula")]
        public static void Dogrula()
        {
            SavasVarlikUretici.Uret(false, out _, out var harita);
            var k = harita.Kayitlar.Single(x => x.Anahtar == SinifGorselHaritasi.OnekMob + Id);
            var t = k.Tanim;
            if (!t || !t.Prefab || !t.AnimatorKontrolcusu || !t.AnimasyonSeti ||
                !Mathf.Approximately(k.OlcekCarpani, 0.62f) || harita.Kayitlar.Any(x => x != k && x.Tanim == t))
                throw new InvalidOperationException("Bandikut kimliği, ölçeği veya özel tanımı hatalı.");
            var ornek = UnityEngine.Object.Instantiate(t.Prefab);
            AnimatorOverrideController kontrol = null;
            try
            {
                var animator = ornek.GetComponentInChildren<Animator>();
                var surucu = new AnimatorSurucusu(animator, t.AnimatorKontrolcusu, t.AnimasyonSeti, 0f);
                kontrol = animator.runtimeAnimatorController as AnimatorOverrideController;
                for (int i = 0; i < AnimasyonAdlari.Sayi; i++)
                {
                    var ad = (AnimasyonAdi)i;
                    var zaman = t.AnimasyonSeti.Zaman(ad);
                    var beklenen = YerTutucuSureleri.Al(ad);
                    if (!surucu.Var(ad) || !kontrol ||
                        kontrol[AnimatorSurucusu.YerTutucuOnek + AnimasyonAdlari.Ad(ad)] != t.AnimasyonSeti.Klip(ad) ||
                        !Mathf.Approximately(zaman.Sure, beklenen.Sure) ||
                        !Mathf.Approximately(zaman.VurusAni, beklenen.VurusAni))
                        throw new InvalidOperationException("Bandikut durum bağlantısı eksik " + ad);
                }
                Debug.Log("Bandikut kimliği, ölçeği ve on hareket bağlantısı doğrulandı.");
            }
            finally
            {
                UnityEngine.Object.DestroyImmediate(ornek);
                if (kontrol) UnityEngine.Object.DestroyImmediate(kontrol);
            }
        }

        internal static KarakterTanimi Uret(KarakterTanimi temel, bool yenile)
        {
            return Al(KarakterKlasoru + "/KucukBandikut.asset", yenile, () =>
            {
                IceAktar();
                var set = Al(AnimasyonKlasoru + "/Bandikut.asset", yenile, Hareketler);
                var prefab = yenile ? null : AssetDatabase.LoadAssetAtPath<GameObject>(Prefab);
                var t = ScriptableObject.CreateInstance<KarakterTanimi>();
                t.Ayarla(prefab ? prefab : Govde(), null, temel.YerTutucuSekli, temel.Yukseklik, temel.Olcek,
                    temel.Renk, temel.IkincilRenk, 0f, set, temel.SaldiriTarzi, temel.HalkaYaricapi);
                var alanlar = new SerializedObject(t);
                alanlar.FindProperty("animatorKontrolcusu").objectReferenceValue =
                    AssetDatabase.LoadAssetAtPath<RuntimeAnimatorController>(AnimatorYolu);
                alanlar.ApplyModifiedPropertiesWithoutUndo();
                if (!t.AnimatorKontrolcusu) throw new InvalidOperationException("Savaş kontrolcüsü bulunamadı.");
                return t;
            });
        }
    }
}
