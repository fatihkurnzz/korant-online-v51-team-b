using System;
using System.Linq;
using UnityEditor;
using UnityEngine;
using static Korant.Savas.Araclar.SavasVarlikUretici;

namespace Korant.Savas.Araclar
{
    public sealed class BandikutKur
    {
        internal const string Id = "small_bandicoot";
        internal static readonly BandikutKur Bandikut = new BandikutKur("Bandikut", "KucukBandikut", 15596);
        internal static readonly BandikutKur Kurt = new BandikutKur("KulKurdu", "KulKurdu", 16128);

        readonly string ad, govdeAdi, Dizin, Model, Prefab;
        readonly int ucgen;
        BandikutKur(string ad, string govdeAdi, int ucgen)
        {
            this.ad = ad;
            this.govdeAdi = govdeAdi;
            this.ucgen = ucgen;
            Dizin = "Assets/_Korant/Savas/" + ad + "/";
            Model = Dizin + ad + "Mobil.fbx";
            Prefab = Dizin + govdeAdi + ".prefab";
        }

        internal static bool EskiKayit(SinifGorselHaritasi.Kayit k)
        {
            var t = k.Tanim;
            return k.Anahtar == SinifGorselHaritasi.OnekMob + Id && t && !t.Prefab &&
                string.IsNullOrEmpty(t.ModelAdresi) && !t.AnimatorKontrolcusu &&
                AssetDatabase.GetAssetPath(t) == KarakterKlasoru + "/Canavar_quad.asset" &&
                AssetDatabase.GetAssetPath(t.AnimasyonSeti) == AnimasyonKlasoru + "/AnimasyonSeti_YerTutucu.asset";
        }

        void IceAktar()
        {
            var m = AssetImporter.GetAtPath(Model) as ModelImporter;
            if (!m) throw new InvalidOperationException(govdeAdi + " FBX bulunamadı.");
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
                throw new InvalidOperationException(govdeAdi + " için on hareket bekleniyor.");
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

        AnimasyonSeti Hareketler()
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
                    throw new InvalidOperationException(govdeAdi + " hareketi veya süresi geçersiz " + ad);
                set.Ata(tur, klip, null, zaman.VurusAni, zaman.Sure);
            }
            return set;
        }

        GameObject Govde()
        {
            var kaynak = AssetDatabase.LoadAssetAtPath<GameObject>(Model);
            var kok = new GameObject(govdeAdi);
            try
            {
                var model = UnityEngine.Object.Instantiate(kaynak, kok.transform, false);
                var deri = model.GetComponentsInChildren<SkinnedMeshRenderer>(true).Single();
                var animator = model.GetComponent<Animator>();
                if (!animator || !animator.avatar || !animator.avatar.isValid || deri.bones.Length != 20 ||
                    deri.sharedMesh.subMeshCount != 1 || deri.sharedMesh.GetIndexCount(0) != ucgen * 3)
                    throw new InvalidOperationException(govdeAdi + " iskeleti veya ağı değişmiş.");
                animator.applyRootMotion = false;
                Vector3 Nokta(string ad) => deri.bones.Single(x => x.name == ad).position;
                var ileri = Vector3.ProjectOnPlane(Nokta("Jaw") - Nokta("Spine"), Vector3.up);
                if (ileri.sqrMagnitude < 0.001f) throw new InvalidOperationException(govdeAdi + " yönü belirlenemedi.");
                model.transform.rotation = Quaternion.FromToRotation(ileri.normalized, Vector3.forward) * model.transform.rotation;
                string yol = Dizin + ad + ".mat";
                var mat = AssetDatabase.LoadAssetAtPath<Material>(yol);
                if (!mat)
                {
                    var veri = AssetDatabase.LoadAssetAtPath<TextAsset>(Dizin + ad + "Palet.json");
                    if (!veri) throw new InvalidOperationException(govdeAdi + " paleti yok.");
                    mat = KorBaltaKur.PaletOlustur(veri, ad, yol);
                }
                deri.sharedMaterial = mat;
                var sonuc = PrefabUtility.SaveAsPrefabAsset(kok, Prefab, out bool ok);
                if (!ok || !sonuc) throw new InvalidOperationException(govdeAdi + " prefabı oluşturulamadı.");
                return sonuc;
            }
            finally { UnityEngine.Object.DestroyImmediate(kok); }
        }

        [MenuItem("Korant/Savaş/Bandikut ve Kül Kurdu bağlantılarını doğrula")]
        public static void Dogrula()
        {
            SavasVarlikUretici.Uret(false, out _, out var harita);
            Dogrula(harita, SinifGorselHaritasi.OnekMob + Id, 0.62f);
            Dogrula(harita, SinifGorselHaritasi.KulKurdu, 1f);
        }

        static void Dogrula(SinifGorselHaritasi harita, string anahtar, float olcek)
        {
            var k = harita.Kayitlar.Single(x => x.Anahtar == anahtar);
            var t = k.Tanim;
            if (!t || !t.Prefab || !t.AnimatorKontrolcusu || !t.AnimasyonSeti ||
                !Mathf.Approximately(k.OlcekCarpani, olcek) || harita.Kayitlar.Any(x => x != k && x.Tanim == t))
                throw new InvalidOperationException(anahtar + " kimliği, ölçeği veya özel tanımı hatalı.");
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
                        throw new InvalidOperationException(anahtar + " durum bağlantısı eksik " + ad);
                }
                Debug.Log(anahtar + " kimliği, ölçeği ve on hareket bağlantısı doğrulandı.");
            }
            finally
            {
                UnityEngine.Object.DestroyImmediate(ornek);
                if (kontrol) UnityEngine.Object.DestroyImmediate(kontrol);
            }
        }

        internal KarakterTanimi Uret(KarakterTanimi temel, bool yenile)
        {
            return Al(KarakterKlasoru + "/" + govdeAdi + ".asset", yenile, () =>
            {
                IceAktar();
                var set = Al(AnimasyonKlasoru + "/" + ad + ".asset", yenile, Hareketler);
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
